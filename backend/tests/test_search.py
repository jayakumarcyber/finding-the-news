import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.utils.query_generator import generate_search_queries
from app.utils.url_normalizer import normalize_url, deduplicate_sources
from app.utils.relevance_ranker import calculate_relevance_score
from app.core.source_rules import classify_source_domain
from app.services.search_provider import MockSearchProvider
from app.services.search_service import execute_claim_search

client = TestClient(app)


def test_query_generator():
    claim = "The government has completely banned Instagram in India"
    queries = generate_search_queries(claim, max_queries=4)
    assert len(queries) > 0
    assert "India" in queries[0] or "government" in queries[0]


def test_url_normalization():
    # Test tracking params stripping & scheme validation
    url1 = "https://www.reuters.com/world/news?utm_source=twitter&utm_medium=social&fbclid=12345/"
    norm1 = normalize_url(url1)
    assert norm1 == "https://reuters.com/world/news"

    # Test invalid scheme
    assert normalize_url("ftp://invalid.com/file") is None
    assert normalize_url("not_a_url") is None


def test_duplicate_removal():
    raw_sources = [
        {"url": "https://reuters.com/news?utm_source=a", "title": "Article 1"},
        {"url": "https://reuters.com/news?utm_source=b", "title": "Article 1 Duplicate"},
        {"url": "https://pib.gov.in/release", "title": "Official Release"},
    ]
    unique = deduplicate_sources(raw_sources)
    assert len(unique) == 2
    assert unique[0]["url"] == "https://reuters.com/news"


def test_source_classification():
    assert classify_source_domain("https://pib.gov.in/release") == "OFFICIAL"
    assert classify_source_domain("https://altnews.in/fact-check-123") == "FACT_CHECK"
    assert classify_source_domain("https://reuters.com/article") == "MAJOR_NEWS"
    assert classify_source_domain("https://nature.com/articles/123") == "SPECIALIZED"
    assert classify_source_domain("https://randomblog.com/post") == "SECONDARY"


def test_relevance_scoring():
    claim = "Government bans Instagram social media app"
    title_high = "Government Announces Official Ban on Instagram App"
    snippet_high = "Official statements confirm Instagram app is banned."
    title_low = "Weather forecast for tomorrow in Mumbai"
    snippet_low = "Clear skies expected across western coast."

    score_high = calculate_relevance_score(claim, title_high, snippet_high)
    score_low = calculate_relevance_score(claim, title_low, snippet_low)

    assert score_high > score_low
    assert 0.0 <= score_high <= 1.0


@pytest.mark.anyio
async def test_search_service_with_mock():
    claim = "The government has announced a complete ban on Instagram in India"
    mock_provider = MockSearchProvider()
    result = await execute_claim_search(claim, provider_override=mock_provider)

    assert result["search_completed"] is True
    assert result["total_sources"] > 0
    assert len(result["queries"]) > 0
    assert result["metadata"]["status"] in ("COMPLETED", "PARTIAL")


def test_api_search_endpoint_valid():
    response = client.post(
        "/api/v1/verify/search",
        json={"claim": "The government has announced a complete ban on Instagram in India"},
    )
    assert response.status_code == 200
    data = response.json()
    assert data["search_completed"] is True
    assert "sources" in data
    assert "metadata" in data
    assert data["metadata"]["status"] in ("COMPLETED", "PARTIAL")


def test_api_search_endpoint_too_short():
    response = client.post(
        "/api/v1/verify/search",
        json={"claim": "Short"},
    )
    assert response.status_code == 422  # Validation error for min_length=10


def test_api_search_endpoint_too_long():
    response = client.post(
        "/api/v1/verify/search",
        json={"claim": "A" * 1005},
    )
    assert response.status_code == 422  # Validation error for max_length=1000
