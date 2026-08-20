from fastapi import APIRouter, HTTPException, status
from app.schemas.conflict import ConflictRequest, ConflictAnalysis
from app.services.conflict_service import ConflictAnalysisService

router = APIRouter()


@router.post(
    "/conflicts",
    response_model=ConflictAnalysis,
    status_code=status.HTTP_200_OK,
    summary="Perform stand-alone evidence conflict & source consensus analysis",
    description="Evaluates reporting agreement, detects pairwise contradictions across stances/dates/numbers, flags same-origin syndication, and calculates source consensus level.",
)
async def analyze_evidence_conflicts(request: ConflictRequest):
    """
    POST /api/v1/verify/conflicts endpoint handler.
    """
    if not request.claim.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Claim string cannot be empty.",
        )

    if not request.sources:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Sources array cannot be empty.",
        )

    try:
        conflict_result = ConflictAnalysisService.analyze_conflicts(request.claim, request.sources)
        return conflict_result
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred during conflict analysis: {str(e)}",
        )
