from pydantic import BaseModel, Field
from typing import List, Dict, Any, Literal

ConfidenceLevel = Literal["HIGH", "MEDIUM", "LOW"]


class AssistantRequest(BaseModel):
    """Voice Assistant follow-up question request schema."""

    question: str = Field(..., min_length=2, max_length=500, description="The follow-up question regarding the verification result.")
    verification_result: Dict[str, Any] = Field(..., description="The full verification result context.")


class AssistantResponse(BaseModel):
    """Voice Assistant response schema."""

    answer: str
    grounded: bool = True
    referenced_sources: List[str] = Field(default_factory=list)
    confidence: ConfidenceLevel = "HIGH"
