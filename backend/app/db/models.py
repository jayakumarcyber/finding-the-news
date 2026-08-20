import uuid
from datetime import datetime, timezone
from sqlalchemy import String, Integer, Float, Boolean, Text, DateTime, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.db.database import Base


def generate_uuid() -> str:
    """Generates a string UUID4."""
    return str(uuid.uuid4())


class User(Base):
    """User Account model for multi-user authentication & history ownership."""

    __tablename__ = "users"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=generate_uuid)
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True, nullable=False)
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)
    display_name: Mapped[str] = mapped_column(String(255), nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)

    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), index=True)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

    # Relationships
    sessions: Mapped[list["VerificationSession"]] = relationship("VerificationSession", back_populates="user", cascade="all, delete-orphan")


class VerificationSession(Base):
    """Core persistent Verification Session model."""

    __tablename__ = "verification_sessions"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=generate_uuid)
    user_id: Mapped[str] = mapped_column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=True, index=True)

    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), index=True)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))
    
    status: Mapped[str] = mapped_column(String(20), default="COMPLETED")
    input_type: Mapped[str] = mapped_column(String(20), default="TEXT", index=True)
    
    original_claim: Mapped[str] = mapped_column(Text, index=True)
    extracted_claim: Mapped[str] = mapped_column(Text)
    
    verdict: Mapped[str] = mapped_column(String(20), index=True)
    confidence_score: Mapped[int] = mapped_column(Integer, default=70)
    confidence_level: Mapped[str] = mapped_column(String(20), default="MEDIUM")
    
    explanation: Mapped[str] = mapped_column(Text, nullable=True)
    correct_answer: Mapped[str] = mapped_column(Text, nullable=True)
    what_actually_happened: Mapped[str] = mapped_column(Text, nullable=True)
    summary: Mapped[str] = mapped_column(Text, nullable=True)

    # Relationships
    user: Mapped["User"] = relationship("User", back_populates="sessions")
    sources: Mapped[list["VerificationSource"]] = relationship("VerificationSource", back_populates="session", cascade="all, delete-orphan")
    entities: Mapped[list["VerificationEntity"]] = relationship("VerificationEntity", back_populates="session", cascade="all, delete-orphan")
    events: Mapped[list["VerificationEvent"]] = relationship("VerificationEvent", back_populates="session", cascade="all, delete-orphan")
    conflicts: Mapped[list["VerificationConflict"]] = relationship("VerificationConflict", back_populates="session", cascade="all, delete-orphan")


class VerificationSource(Base):
    """Persistent Source Citation model."""

    __tablename__ = "verification_sources"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=generate_uuid)
    verification_id: Mapped[str] = mapped_column(String(36), ForeignKey("verification_sessions.id", ondelete="CASCADE"), index=True)
    
    url: Mapped[str] = mapped_column(Text)
    canonical_url: Mapped[str] = mapped_column(Text, nullable=True)
    publisher: Mapped[str] = mapped_column(String(255), nullable=True)
    title: Mapped[str] = mapped_column(Text)
    published_at: Mapped[str] = mapped_column(String(100), nullable=True)
    source_type: Mapped[str] = mapped_column(String(50), default="SECONDARY")
    relevance_score: Mapped[float] = mapped_column(Float, default=0.5)
    retrieval_status: Mapped[str] = mapped_column(String(50), default="FETCHED")
    relation: Mapped[str] = mapped_column(String(50), default="UNCLEAR")
    quality: Mapped[str] = mapped_column(String(50), default="MEDIUM")
    evidence_type: Mapped[str] = mapped_column(String(50), default="SECONDARY")

    # Relationships
    session: Mapped["VerificationSession"] = relationship("VerificationSession", back_populates="sources")
    passages: Mapped[list["EvidencePassageModel"]] = relationship("EvidencePassageModel", back_populates="source", cascade="all, delete-orphan")


class EvidencePassageModel(Base):
    """Persistent Extracted Evidence Passage model."""

    __tablename__ = "evidence_passages"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=generate_uuid)
    source_id: Mapped[str] = mapped_column(String(36), ForeignKey("verification_sources.id", ondelete="CASCADE"), index=True)
    
    passage: Mapped[str] = mapped_column(Text)
    relevance_score: Mapped[float] = mapped_column(Float, default=0.8)

    # Relationship
    source: Mapped["VerificationSource"] = relationship("VerificationSource", back_populates="passages")


class VerificationEntity(Base):
    """Persistent Grounded Entity model."""

    __tablename__ = "verification_entities"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=generate_uuid)
    verification_id: Mapped[str] = mapped_column(String(36), ForeignKey("verification_sessions.id", ondelete="CASCADE"), index=True)
    
    name: Mapped[str] = mapped_column(String(255))
    normalized_name: Mapped[str] = mapped_column(String(255))
    entity_type: Mapped[str] = mapped_column(String(50))
    confidence: Mapped[float] = mapped_column(Float, default=0.8)

    # Relationship
    session: Mapped["VerificationSession"] = relationship("VerificationSession", back_populates="entities")


class VerificationEvent(Base):
    """Persistent Reconstructed Timeline Event model."""

    __tablename__ = "verification_events"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=generate_uuid)
    verification_id: Mapped[str] = mapped_column(String(36), ForeignKey("verification_sessions.id", ondelete="CASCADE"), index=True)
    
    event_type: Mapped[str] = mapped_column(String(50))
    title: Mapped[str] = mapped_column(Text)
    description: Mapped[str] = mapped_column(Text)
    status: Mapped[str] = mapped_column(String(50), default="UNKNOWN")
    event_date: Mapped[str] = mapped_column(String(50), nullable=True)
    location: Mapped[str] = mapped_column(String(255), nullable=True)
    confidence: Mapped[float] = mapped_column(Float, default=0.8)

    # Relationship
    session: Mapped["VerificationSession"] = relationship("VerificationSession", back_populates="events")


class VerificationConflict(Base):
    """Persistent Evidence Conflict model."""

    __tablename__ = "verification_conflicts"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=generate_uuid)
    verification_id: Mapped[str] = mapped_column(String(36), ForeignKey("verification_sessions.id", ondelete="CASCADE"), index=True)
    
    conflict_type: Mapped[str] = mapped_column(String(50))
    severity: Mapped[str] = mapped_column(String(20), default="MEDIUM")
    materiality: Mapped[str] = mapped_column(String(20), default="MATERIAL")
    description: Mapped[str] = mapped_column(Text)
    source_a: Mapped[str] = mapped_column(String(255))
    source_b: Mapped[str] = mapped_column(String(255))
    resolved: Mapped[bool] = mapped_column(Boolean, default=False)
    resolution: Mapped[str] = mapped_column(Text, nullable=True)

    # Relationship
    session: Mapped["VerificationSession"] = relationship("VerificationSession", back_populates="conflicts")
