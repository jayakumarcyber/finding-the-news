from fastapi import APIRouter, HTTPException, status
from app.schemas.search import SearchRequest, SearchResponse
from app.services.search_service import execute_claim_search

router = APIRouter()


@router.post(
    "/search",
    response_model=SearchResponse,
    status_code=status.HTTP_200_OK,
    summary="Perform real-time search & source collection for a news claim",
    description="Deconstructs claim into verification queries, searches live news repositories, normalizes URLs, removes duplicates, classifies domain types, and returns ranked sources.",
)
async def search_news_claim(request: SearchRequest):
    """
    POST /api/v1/verify/search endpoint handler.
    """
    claim_text = request.claim.strip()
    if not claim_text:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Claim string cannot be empty or blank whitespace.",
        )

    try:
        results = await execute_claim_search(claim_text)
        return SearchResponse(**results)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred while executing web search retrieval: {str(e)}",
        )
