from fastapi import APIRouter, HTTPException, status
from app.schemas.source_extraction import SourceExtractionRequest, SourceExtractionResponse, EvidencePassage
from app.utils.ssrf_protector import is_safe_url
from app.services.source_fetcher import SourceFetcher
from app.services.content_extractor import extract_article_content
from app.services.evidence_retriever import extract_relevant_passages

router = APIRouter()


@router.post(
    "/extract",
    response_model=SourceExtractionResponse,
    status_code=status.HTTP_200_OK,
    summary="Safely fetch & extract main text and evidence passages from a public webpage",
    description="Validates target URL against SSRF rules, fetches webpage content within safe resource limits, extracts main text metadata, and identifies relevant evidence passages.",
)
async def extract_source_content(request: SourceExtractionRequest):
    """
    POST /api/v1/sources/extract endpoint handler.
    """
    target_url = request.url.strip()
    if not target_url:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Target URL cannot be empty.",
        )

    # SSRF Protection Check
    is_safe, reason = is_safe_url(target_url)
    if not is_safe:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"SSRF Protection Error: {reason}",
        )

    try:
        retrieval_status, html_content, final_url = await SourceFetcher.fetch_source_html(target_url)

        if retrieval_status != "FETCHED" or not html_content:
            return SourceExtractionResponse(
                url=final_url or target_url,
                retrieval_status=retrieval_status,
                title=None,
                publisher=None,
                author=None,
                published_at=None,
                content_length=0,
                main_text=None,
                evidence_passages=[],
            )

        extracted = extract_article_content(html_content, final_url)
        passages_raw = extract_relevant_passages(
            claim=extracted.get("title", ""),
            text=extracted.get("main_text", ""),
            source_url=final_url,
            publisher=extracted.get("publisher"),
            title=extracted.get("title"),
        )
        passages = [EvidencePassage(**p) for p in passages_raw]

        return SourceExtractionResponse(
            url=final_url,
            canonical_url=extracted.get("canonical_url"),
            retrieval_status="FETCHED",
            title=extracted.get("title"),
            publisher=extracted.get("publisher"),
            author=extracted.get("author"),
            published_at=extracted.get("published_at"),
            content_length=extracted.get("content_length", 0),
            main_text=extracted.get("main_text"),
            evidence_passages=passages,
        )

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred while extracting source content: {str(e)}",
        )
