from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import Optional
from app.db.database import get_db
from app.db.models import User
from app.api.deps import get_optional_current_user
from app.schemas.search import SearchRequest, SearchResponse
from app.schemas.verification import (
    AnalyzeRequest,
    VerificationAnalysisResult,
    PipelineVerificationResponse,
)
from app.services.search_service import execute_claim_search
from app.services.ai_service import EvidenceAnalysisService
from app.services.verification_repository import VerificationRepository

router = APIRouter()


@router.post(
    "/analyze",
    response_model=VerificationAnalysisResult,
    status_code=status.HTTP_200_OK,
    summary="Analyze claim & search sources with AI Evidence Engine",
    description="Ingests user claim and source list, evaluates stance, detects reporting conflicts, and synthesizes a structured verdict.",
)
async def analyze_claim_evidence(request: AnalyzeRequest):
    """
    POST /api/v1/verify/analyze endpoint handler.
    """
    claim_text = request.claim.strip()
    if not claim_text:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Claim string cannot be empty.",
        )

    try:
        raw_sources = [src.model_dump() for src in request.sources]
        result = await EvidenceAnalysisService.analyze_claim_and_evidence(claim_text, raw_sources)
        return result
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred during AI evidence analysis: {str(e)}",
        )


@router.post(
    "",
    response_model=PipelineVerificationResponse,
    status_code=status.HTTP_200_OK,
    summary="Full End-to-End Verification Pipeline (Claim -> Search -> AI Analysis -> Verdict -> Save)",
    description="Orchestrates full verification flow: claim validation, real-time web search, URL normalization, domain classification, AI evidence analysis, final verdict synthesis, and persistent database save.",
)
async def verify_claim_pipeline(
    request: SearchRequest,
    current_user: Optional[User] = Depends(get_optional_current_user),
    db: Session = Depends(get_db),
):
    """
    POST /api/v1/verify endpoint handler.
    """
    claim_text = request.claim.strip()
    if not claim_text:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Claim string cannot be empty.",
        )

    try:
        # Step 1: Real-time search & source collection
        search_data_dict = await execute_claim_search(claim_text)
        search_response = SearchResponse(**search_data_dict)

        # Step 2: AI evidence analysis & verdict engine
        raw_sources = search_data_dict.get("sources", [])
        verdict_result = await EvidenceAnalysisService.analyze_claim_and_evidence(claim_text, raw_sources)

        pipeline_res = PipelineVerificationResponse(
            claim=claim_text,
            verdict_result=verdict_result,
            search_data=search_response,
            pipeline_completed=True,
        )

        # Step 3: Automatically save verification session to database associated with authenticated user (Phase 10 & 11)
        try:
            user_id = current_user.id if current_user else None
            saved_session = VerificationRepository.save_verification_result(
                db=db,
                claim=claim_text,
                pipeline_result=pipeline_res.model_dump(),
                input_type="TEXT",
                user_id=user_id,
            )
            # Attach verification_id to response object
            setattr(pipeline_res, "verification_id", saved_session.id)
        except Exception as save_err:
            # Failure to save history should log but not fail live verification
            pass

        return pipeline_res

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred during verification pipeline execution: {str(e)}",
        )
