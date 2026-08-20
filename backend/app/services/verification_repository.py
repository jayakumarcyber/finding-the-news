import logging
import uuid
from typing import List, Dict, Any, Optional, Tuple
from sqlalchemy import select, func, or_, desc, asc
from sqlalchemy.orm import Session, joinedload
from app.db.models import (
    VerificationSession,
    VerificationSource,
    EvidencePassageModel,
    VerificationEntity,
    VerificationEvent,
    VerificationConflict,
)

logger = logging.getLogger("finding_the_news.verification_repository")


class VerificationRepository:
    """Service layer handling persistent storage and retrieval of verification sessions."""

    @classmethod
    def save_verification_result(
        cls,
        db: Session,
        claim: str,
        pipeline_result: Dict[str, Any],
        input_type: str = "TEXT",
        user_id: Optional[str] = None,
    ) -> VerificationSession:
        """
        Atomically saves a complete verification result graph to the database.
        """
        verdict_res = pipeline_result.get("verdict_result") or pipeline_result.get("analysisResult") or {}
        search_data = pipeline_result.get("search_data") or pipeline_result.get("searchData") or {}
        sources_list = search_data.get("sources") or pipeline_result.get("sources") or []

        verdict = verdict_res.get("verdict") or pipeline_result.get("status") or "UNVERIFIED"
        conf_data = verdict_res.get("confidence") or pipeline_result.get("confidenceData") or {}
        score = conf_data.get("score", 50)
        level = conf_data.get("level", "MEDIUM")

        session_id = str(uuid.uuid4())

        try:
            # 1. Create Base Verification Session
            session_obj = VerificationSession(
                id=session_id,
                user_id=user_id,
                status="COMPLETED",
                input_type=input_type.upper(),
                original_claim=claim,
                extracted_claim=verdict_res.get("claim_analysis", {}).get("main_claim", claim),
                verdict=verdict,
                confidence_score=score,
                confidence_level=level,
                explanation=verdict_res.get("explanation") or pipeline_result.get("summary"),
                correct_answer=verdict_res.get("correct_answer") or pipeline_result.get("correctAnswer"),
                what_actually_happened=verdict_res.get("what_actually_happened") or pipeline_result.get("whatActuallyHappened"),
                summary=verdict_res.get("explanation") or pipeline_result.get("summary"),
            )
            db.add(session_obj)
            db.flush()

            # 2. Save Sources and Passages
            for src in sources_list:
                src_id = str(uuid.uuid4())
                pub = src.get("publisher") or src.get("title", "Unknown Publisher")
                src_obj = VerificationSource(
                    id=src_id,
                    verification_id=session_id,
                    url=src.get("url", ""),
                    canonical_url=src.get("canonical_url"),
                    publisher=pub,
                    title=src.get("title", ""),
                    published_at=str(src.get("publishedDate") or src.get("published_at") or ""),
                    source_type=src.get("source_type") or src.get("sourceType") or "SECONDARY",
                    relevance_score=src.get("relevance_score", 0.5),
                    retrieval_status=src.get("retrieval_status", "FETCHED"),
                    relation=src.get("relation", "UNCLEAR"),
                    quality=src.get("quality", "MEDIUM"),
                    evidence_type=src.get("evidence_type", "SECONDARY"),
                )
                db.add(src_obj)
                db.flush()

                # Save Evidence Passages
                passages = src.get("evidence_passages", [])
                for p in passages:
                    p_text = p.get("passage") if isinstance(p, dict) else getattr(p, "passage", "")
                    p_score = p.get("relevance_score") if isinstance(p, dict) else getattr(p, "relevance_score", 0.8)
                    if p_text:
                        p_obj = EvidencePassageModel(
                            id=str(uuid.uuid4()),
                            source_id=src_id,
                            passage=p_text,
                            relevance_score=p_score,
                        )
                        db.add(p_obj)

            # 3. Save Conflict Analysis Items
            conflict_analysis = verdict_res.get("conflict_analysis") or {}
            conflicts_list = conflict_analysis.get("conflicts", [])
            for c in conflicts_list:
                c_dict = c if isinstance(c, dict) else c.dict()
                c_obj = VerificationConflict(
                    id=str(uuid.uuid4()),
                    verification_id=session_id,
                    conflict_type=c_dict.get("type", "DIRECT_CONTRADICTION"),
                    severity=c_dict.get("severity", "MEDIUM"),
                    materiality=c_dict.get("materiality", "MATERIAL"),
                    description=c_dict.get("description", ""),
                    source_a=c_dict.get("source_a", ""),
                    source_b=c_dict.get("source_b", ""),
                    resolved=c_dict.get("resolved", False),
                    resolution=c_dict.get("resolution"),
                )
                db.add(c_obj)

            # Commit all objects atomically
            db.commit()
            db.refresh(session_obj)
            logger.info(f"Verification session {session_id} saved to database for user '{user_id}'.")
            return session_obj

        except Exception as e:
            db.rollback()
            logger.error(f"Failed to save verification result for claim '{claim}': {e}")
            raise e

    @classmethod
    def get_history(
        cls,
        db: Session,
        limit: int = 20,
        offset: int = 0,
        search: Optional[str] = None,
        verdict: Optional[str] = None,
        input_type: Optional[str] = None,
        sort_by: str = "newest",
        user_id: Optional[str] = None,
    ) -> Tuple[List[VerificationSession], int]:
        """
        Retrieves user-isolated paginated verification history with optional search & filters.
        """
        query = select(VerificationSession)

        # Enforce user ownership isolation
        if user_id:
            query = query.where(VerificationSession.user_id == user_id)

        # Apply search filter
        if search and search.strip():
            search_pattern = f"%{search.strip().lower()}%"
            query = query.where(
                or_(
                    func.lower(VerificationSession.original_claim).like(search_pattern),
                    func.lower(VerificationSession.extracted_claim).like(search_pattern),
                )
            )

        # Apply verdict filter
        if verdict and verdict.strip() and verdict.upper() != "ALL":
            query = query.where(VerificationSession.verdict == verdict.upper())

        # Apply input type filter
        if input_type and input_type.strip() and input_type.upper() != "ALL":
            query = query.where(VerificationSession.input_type == input_type.upper())

        # Get total count
        count_query = select(func.count()).select_from(query.subquery())
        total_count = db.scalar(count_query) or 0

        # Apply sorting
        if sort_by == "oldest":
            query = query.order_by(asc(VerificationSession.created_at))
        else:
            query = query.order_by(desc(VerificationSession.created_at))

        # Apply pagination limits (max 100)
        safe_limit = min(max(1, limit), 100)
        query = query.offset(max(0, offset)).limit(safe_limit)

        items = db.scalars(query).all()
        return list(items), total_count

    @classmethod
    def get_verification_by_id(
        cls, db: Session, verification_id: str, user_id: Optional[str] = None
    ) -> Optional[VerificationSession]:
        """
        Loads complete verification result graph by UUID if owned by user_id (IDOR defense).
        """
        query = (
            select(VerificationSession)
            .where(VerificationSession.id == verification_id)
            .options(
                joinedload(VerificationSession.sources).joinedload(VerificationSource.passages),
                joinedload(VerificationSession.entities),
                joinedload(VerificationSession.events),
                joinedload(VerificationSession.conflicts),
            )
        )

        if user_id:
            query = query.where(VerificationSession.user_id == user_id)

        return db.scalar(query)

    @classmethod
    def delete_verification(cls, db: Session, verification_id: str, user_id: Optional[str] = None) -> bool:
        """
        Deletes a verification session if owned by user_id.
        """
        query = select(VerificationSession).where(VerificationSession.id == verification_id)
        if user_id:
            query = query.where(VerificationSession.user_id == user_id)

        session_obj = db.scalar(query)
        if not session_obj:
            return False

        try:
            db.delete(session_obj)
            db.commit()
            logger.info(f"Verification session {verification_id} deleted successfully.")
            return True
        except Exception as e:
            db.rollback()
            logger.error(f"Error deleting verification session {verification_id}: {e}")
            raise e
