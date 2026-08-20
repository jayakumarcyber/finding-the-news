from pydantic import BaseModel, Field
from typing import List, Optional, Literal
from app.schemas.search import SearchSource, SearchResponse

VerdictType = Literal["REAL", "FAKE", "MISLEADING", "UNVERIFIED"]
RelationType = Literal["SUPPORTS", "CONTRADICTS", "UNCLEAR"]
QualityType = Literal["HIGH", "MEDIUM", "LOW", "UNKNOWN"]
EvidenceType = Literal["PRIMARY", "SECONDARY", "TERTIARY", "UNKNOWN"]
ConfidenceLevelType = Literal["HIGH", "MEDIUM", "LOW"]


class SourceStanceAnalysis(BaseModel):
    """Source stance and evidence evaluation schema."""

    url: str
    relation: RelationType
    quality: QualityType
    evidence_type: EvidenceType
    evidence_summary: str


class ClaimDecomposition(BaseModel):
    """Extracted claim components."""

    main_claim: str
    entities: List[str] = Field(default_factory=list)
    qualifiers: List[str] = Field(default_factory=list)


class EventDetails(BaseModel):
    """Evidence-supported event metadata (NO GUESSES, null if unknown)."""

    date: Optional[str] = None
    time: Optional[str] = None
    location: Optional[str] = None
    people: List[str] = Field(default_factory=list)
    organizations: List[str] = Field(default_factory=list)
    description: Optional[str] = None


class EvidenceSummary(BaseModel):
    """Calculated source metrics."""

    sources_checked: int = 0
    supporting: int = 0
    contradicting: int = 0
    unclear: int = 0


class ConfidenceScore(BaseModel):
    """Evidence-grounded confidence metric."""

    score: int = Field(..., ge=0, le=100)
    level: ConfidenceLevelType


class ConflictAnalysis(BaseModel):
    """Disagreement detection across sources."""

    has_conflict: bool = False
    summary: Optional[str] = None


class VerificationAnalysisResult(BaseModel):
    """Strict structured output produced by the AI evidence analysis engine."""

    verdict: VerdictType
    confidence: ConfidenceScore
    claim_analysis: ClaimDecomposition
    explanation: str
    correct_answer: str
    what_actually_happened: Optional[str] = None
    event_details: EventDetails
    evidence_summary: EvidenceSummary
    source_analysis: List[SourceStanceAnalysis] = Field(default_factory=list)
    conflict_analysis: ConflictAnalysis


class AnalyzeRequest(BaseModel):
    """Request schema for standalone AI analysis endpoint."""

    claim: str = Field(..., min_length=10, max_length=1000)
    sources: List[SearchSource] = Field(default_factory=list)


class PipelineVerificationResponse(BaseModel):
    """Full end-to-end verification pipeline response schema."""

    claim: str
    verdict_result: VerificationAnalysisResult
    search_data: SearchResponse
    pipeline_completed: bool
