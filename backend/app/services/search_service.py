import time
import logging
import asyncio
from typing import Dict, Any, List
from app.core.config import settings
from app.core.source_rules import classify_source_domain
from app.utils.query_generator import generate_search_queries
from app.utils.url_normalizer import normalize_url, deduplicate_sources
from app.utils.relevance_ranker import calculate_relevance_score
from app.services.search_provider import get_search_provider, SearchProvider
from app.services.source_fetcher import SourceFetcher
from app.services.content_extractor import extract_article_content
from app.services.evidence_retriever import extract_relevant_passages

logger = logging.getLogger("finding_the_news.search_service")

MAX_SOURCES_TO_FETCH = 5


async def _enrich_source_with_content(claim: str, source: Dict[str, Any]) -> Dict[str, Any]:
    """Helper to fetch webpage HTML and extract relevant evidence passages."""
    url = source.get("url", "")
    if not url:
        source["retrieval_status"] = "ERROR"
        source["evidence_passages"] = []
        return source

    retrieval_status, html_content, final_url = await SourceFetcher.fetch_source_html(url)
    source["retrieval_status"] = retrieval_status
    source["evidence_passages"] = []

    if retrieval_status == "FETCHED" and html_content:
        try:
            extracted = extract_article_content(html_content, final_url)
            source["canonical_url"] = extracted.get("canonical_url")
            source["author"] = extracted.get("author")
            source["content_length"] = extracted.get("content_length", 0)

            if extracted.get("published_at") and not source.get("published_at"):
                source["published_at"] = extracted["published_at"]

            if extracted.get("title") and len(extracted["title"]) > len(source.get("title", "")):
                source["title"] = extracted["title"]

            # Extract claim-relevant evidence passages
            main_text = extracted.get("main_text", "")
            if main_text:
                passages = extract_relevant_passages(
                    claim=claim,
                    text=main_text,
                    source_url=final_url,
                    publisher=source.get("publisher"),
                    title=source.get("title"),
                    top_k=4,
                )
                source["evidence_passages"] = passages

        except Exception as err:
            logger.warning(f"Failed to extract content for URL '{url}': {err}")

    return source


async def execute_claim_search(
    claim: str,
    provider_override: SearchProvider | None = None
) -> Dict[str, Any]:
    """
    Executes full Phase 3 & Phase 5 search & deep extraction workflow:
    Query Generation -> Search Execution -> Normalization -> Deduplication ->
    Domain Classification -> Relevance Ranking -> Deep Content Fetching -> Evidence Passages -> Structured Response.
    """
    start_time = time.time()
    
    # 1. Query Generation
    queries = generate_search_queries(claim, max_queries=settings.MAX_SEARCH_QUERIES)
    logger.info(f"Search started for claim: '{claim[:40]}...'. Queries generated: {len(queries)}")

    provider = provider_override or get_search_provider()
    
    raw_results: List[Dict[str, Any]] = []
    successful_queries = 0
    failed_queries = 0

    # 2. Search Execution across queries
    for query in queries:
        try:
            results = await provider.search(query, max_results=settings.MAX_RESULTS_PER_QUERY)
            if results:
                raw_results.extend(results)
                successful_queries += 1
            else:
                successful_queries += 1
        except Exception as err:
            failed_queries += 1
            logger.warning(f"Query search failed for query '{query}': {err}")

    # 3. Normalization & Deduplication
    unique_raw_sources = deduplicate_sources(raw_results)

    # 4. Domain Classification & Relevance Ranking
    processed_sources: List[Dict[str, Any]] = []
    for item in unique_raw_sources:
        url = item.get("url")
        norm_url = normalize_url(url)
        if not norm_url:
            continue

        title = item.get("title", "")
        snippet = item.get("snippet", "")
        publisher = item.get("publisher") or "Unknown Publisher"
        published_at = item.get("published_at")

        source_type = classify_source_domain(norm_url, publisher)
        rel_score = calculate_relevance_score(claim, title, snippet)

        processed_sources.append({
            "title": title,
            "url": norm_url,
            "publisher": publisher,
            "published_at": published_at,
            "snippet": snippet,
            "source_type": source_type,
            "relevance_score": rel_score,
            "retrieval_status": "PENDING",
            "canonical_url": None,
            "author": None,
            "content_length": 0,
            "evidence_passages": [],
        })

    # 5. Ranking in descending order of relevance score
    processed_sources.sort(key=lambda s: s["relevance_score"], reverse=True)

    # 6. Apply final result limit
    final_sources = processed_sources[:settings.MAX_FINAL_SOURCES]

    # 7. Phase 5: Deep Source Fetching & Evidence Passage Extraction for top candidate sources
    sources_to_enrich = final_sources[:MAX_SOURCES_TO_FETCH]
    if sources_to_enrich:
        logger.info(f"Enriching top {len(sources_to_enrich)} sources with deep article extraction...")
        enrich_tasks = [_enrich_source_with_content(claim, src) for src in sources_to_enrich]
        enriched_sources = await asyncio.gather(*enrich_tasks, return_exceptions=True)
        
        for idx, res in enumerate(enriched_sources):
            if isinstance(res, dict):
                final_sources[idx] = res

    duration_ms = round((time.time() - start_time) * 1000)

    status = "COMPLETED"
    if failed_queries > 0 and successful_queries > 0:
        status = "PARTIAL"
    elif failed_queries > 0 and successful_queries == 0:
        status = "FAILED"

    return {
        "claim": claim,
        "queries": queries,
        "sources": final_sources,
        "total_sources": len(final_sources),
        "search_completed": True,
        "metadata": {
            "search_duration_ms": duration_ms,
            "queries_used": len(queries),
            "sources_found": len(processed_sources),
            "successful_queries": successful_queries,
            "failed_queries": failed_queries,
            "status": status,
        },
    }
