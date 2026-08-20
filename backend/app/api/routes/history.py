from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from typing import Optional
from app.db.database import get_db, init_db
from app.db.models import User
from app.schemas.history import HistoryResponse, HistoryItem
from app.services.verification_repository import VerificationRepository
from app.api.deps import get_current_user

router = APIRouter()

# Ensure DB tables are created on route load
init_db()


@router.get(
    "",
    response_model=HistoryResponse,
    status_code=status.HTTP_200_OK,
    summary="Get paginated user-owned verification history",
    description="Retrieves a paginated list of verification sessions belonging strictly to the authenticated user.",
)
def get_verification_history(
    limit: int = Query(20, ge=1, le=100, description="Max history items to return per page."),
    offset: int = Query(0, ge=0, description="Offset index for pagination."),
    search: Optional[str] = Query(None, description="Search keyword in claim text."),
    verdict: Optional[str] = Query(None, description="Filter by verdict (REAL, FAKE, MISLEADING, UNVERIFIED)."),
    input_type: Optional[str] = Query(None, description="Filter by input type (TEXT, VOICE, IMAGE, PDF, DOCX, PPTX, TXT)."),
    sort_by: str = Query("newest", description="Sort order: 'newest' or 'oldest'."),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """GET /api/v1/history endpoint handler."""
    items, total = VerificationRepository.get_history(
        db=db,
        limit=limit,
        offset=offset,
        search=search,
        verdict=verdict,
        input_type=input_type,
        sort_by=sort_by,
        user_id=current_user.id,
    )

    history_items = [
        HistoryItem(
            id=item.id,
            claim=item.original_claim,
            extracted_claim=item.extracted_claim,
            verdict=item.verdict,
            confidence_score=item.confidence_score,
            confidence_level=item.confidence_level,
            input_type=item.input_type,
            status=item.status,
            created_at=item.created_at,
        )
        for item in items
    ]

    return HistoryResponse(
        items=history_items,
        total=total,
        limit=limit,
        offset=offset,
    )


@router.get(
    "/{verification_id}",
    status_code=status.HTTP_200_OK,
    summary="Get single complete verification result by ID (Protected)",
    description="Retrieves the full stored verification result graph if owned by the authenticated user. Returns 404 if not found or owned by another user.",
)
def get_verification_by_id(
    verification_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """GET /api/v1/history/{verification_id} endpoint handler."""
    session_obj = VerificationRepository.get_verification_by_id(db, verification_id, user_id=current_user.id)
    if not session_obj:
        # IDOR Protection: Return 404 rather than revealing another user's record exists
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Verification session '{verification_id}' not found.",
        )

    # Format complete graph for frontend ResultScreen
    sources_data = []
    for s in session_obj.sources:
        passages_data = [{"passage": p.passage, "relevance_score": p.relevance_score} for p in s.passages]
        sources_data.append({
            "url": s.url,
            "canonical_url": s.canonical_url,
            "publisher": s.publisher,
            "title": s.title,
            "published_at": s.published_at,
            "source_type": s.source_type,
            "relevance_score": s.relevance_score,
            "retrieval_status": s.retrieval_status,
            "relation": s.relation,
            "quality": s.quality,
            "evidence_type": s.evidence_type,
            "evidence_passages": passages_data,
        })

    conflicts_data = [
        {
            "type": c.conflict_type,
            "severity": c.severity,
            "materiality": c.materiality,
            "description": c.description,
            "source_a": c.source_a,
            "source_b": c.source_b,
            "resolved": c.resolved,
            "resolution": c.resolution,
        }
        for c in session_obj.conflicts
    ]

    entities_data = [
        {
            "id": e.id,
            "name": e.name,
            "normalized_name": e.normalized_name,
            "type": e.entity_type,
            "confidence": e.confidence,
            "evidence_refs": [],
        }
        for e in session_obj.entities
    ]

    events_data = [
        {
            "id": ev.id,
            "type": ev.event_type,
            "title": ev.title,
            "description": ev.description,
            "status": ev.status,
            "date": ev.event_date,
            "location": ev.location,
            "confidence": ev.confidence,
            "evidence_refs": [],
        }
        for ev in session_obj.events
    ]

    return {
        "id": session_obj.id,
        "claimText": session_obj.original_claim,
        "status": session_obj.verdict,
        "summary": session_obj.explanation,
        "correctAnswer": session_obj.correct_answer,
        "whatActuallyHappened": session_obj.what_actually_happened,
        "verifiedAt": session_obj.created_at.strftime("%Y-%m-%d %H:%M:%S UTC"),
        "isEngineConnected": True,
        "confidenceData": {
            "score": session_obj.confidence_score,
            "level": session_obj.confidence_level,
        },
        "analysisResult": {
            "verdict": session_obj.verdict,
            "confidence": {
                "score": session_obj.confidence_score,
                "level": session_obj.confidence_level,
            },
            "claim_analysis": {
                "main_claim": session_obj.extracted_claim,
                "entities": [e.name for e in session_obj.entities[:5]],
                "qualifiers": [],
            },
            "explanation": session_obj.explanation,
            "correct_answer": session_obj.correct_answer,
            "what_actually_happened": session_obj.what_actually_happened,
            "event_details": {
                "date": session_obj.events[0].event_date if session_obj.events else None,
                "time": None,
                "location": session_obj.events[0].location if session_obj.events else None,
                "people": [e.name for e in session_obj.entities if e.entity_type == "PERSON"],
                "organizations": [e.name for e in session_obj.entities if e.entity_type in ["ORGANIZATION", "GOVERNMENT_BODY"]],
                "description": session_obj.summary,
            },
            "evidence_summary": {
                "sources_checked": len(session_obj.sources),
                "supporting": sum(1 for s in session_obj.sources if s.relation == "SUPPORTS"),
                "contradicting": sum(1 for s in session_obj.sources if s.relation == "CONTRADICTS"),
                "unclear": sum(1 for s in session_obj.sources if s.relation == "UNCLEAR"),
            },
            "source_analysis": [
                {
                    "url": s.url,
                    "relation": s.relation,
                    "quality": s.quality,
                    "evidence_type": s.evidence_type,
                    "evidence_summary": s.title,
                }
                for s in session_obj.sources
            ],
            "conflict_analysis": {
                "has_conflict": len(conflicts_data) > 0,
                "conflicts": conflicts_data,
                "agreement_level": "MODERATE_AGREEMENT" if len(conflicts_data) > 0 else "HIGH_AGREEMENT",
                "summary": f"Retrieved stored verification session with {len(conflicts_data)} conflict(s).",
            },
        },
        "sources": sources_data,
        "searchData": {
            "claim": session_obj.original_claim,
            "sources": sources_data,
            "total_sources": len(sources_data),
            "search_completed": True,
        },
    }


@router.delete(
    "/{verification_id}",
    status_code=status.HTTP_200_OK,
    summary="Delete user-owned verification history entry",
    description="Deletes a verification session if owned by the authenticated user. Returns 404 if not found or owned by another user.",
)
def delete_verification(
    verification_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """DELETE /api/v1/history/{verification_id} endpoint handler."""
    success = VerificationRepository.delete_verification(db, verification_id, user_id=current_user.id)
    if not success:
        # IDOR Protection: Return 404 rather than revealing another user's record exists
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Verification session '{verification_id}' not found.",
        )
    return {
        "success": True,
        "message": f"Verification session '{verification_id}' deleted successfully.",
    }
