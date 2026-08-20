from fastapi import APIRouter, HTTPException, status
from app.schemas.event_intelligence import EventIntelligenceRequest, EventIntelligenceResult
from app.services.event_service import EventIntelligenceService

router = APIRouter()


@router.post(
    "/events",
    response_model=EventIntelligenceResult,
    status_code=status.HTTP_200_OK,
    summary="Perform stand-alone event intelligence & timeline reconstruction",
    description="Extracts grounded entities, discrete event statuses (PROPOSED, ANNOUNCED, APPROVED, IMPLEMENTED, DENIED), separates publication date from event date, and reconstructs a chronological timeline.",
)
async def analyze_events_and_timeline(request: EventIntelligenceRequest):
    """
    POST /api/v1/verify/events endpoint handler.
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
        event_result = EventIntelligenceService.analyze_event_intelligence(request.claim, request.sources)
        return event_result
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred during event intelligence analysis: {str(e)}",
        )
