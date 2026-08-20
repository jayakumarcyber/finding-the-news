from pydantic import BaseModel, Field
from typing import List, Optional, Literal

ConflictType = Literal[
    "DIRECT_CONTRADICTION",
    "NUMERICAL_CONFLICT",
    "DATE_CONFLICT",
    "LOCATION_CONFLICT",
    "ENTITY_CONFLICT",
    "STATUS_CONFLICT",
    "CONTEXT_CONFLICT",
    "INTERPRETATION_CONFLICT",
]

ConflictSeverity = Literal["LOW", "MEDIUM", "HIGH"]
Materiality = Literal["MATERIAL", "NON_MATERIAL"]
AgreementLevel = Literal["HIGH_AGREEMENT", "MODERATE_AGREEMENT", "LOW_AGREEMENT", "UNRESOLVED"]


class ConflictItem(BaseModel):
    """Represents an individual detected evidence conflict between sources."""

    type: ConflictType
    severity: ConflictSeverity = "MEDIUM"
    materiality: Materiality = "MATERIAL"
    description: str = Field(..., description="Clear explanation of the conflict between sources.")
    source_a: str = Field(..., description="Name or title of Source A.")
    source_b: str = Field(..., description="Name or title of Source B.")
    resolved: bool = False
    resolution: Optional[str] = Field(default=None, description="Explanation of how conflict was resolved using primary evidence or recency.")


class ConflictAnalysis(BaseModel):
    """Complete evidence conflict and source consensus analysis schema."""

    has_conflict: bool = False
    agreement_level: AgreementLevel = "HIGH_AGREEMENT"
    conflicts: List[ConflictItem] = Field(default_factory=list)
    unresolved_count: int = 0
    possible_same_origin_detected: bool = False
    summary: str = Field(..., description="Summary of evidence consensus and reporting consistency.")


class ConflictRequest(BaseModel):
    """Request payload for POST /api/v1/verify/conflicts endpoint."""

    claim: str = Field(..., min_length=5, description="The news claim to evaluate.")
    sources: List[dict] = Field(..., description="List of collected evidence sources to compare.")
