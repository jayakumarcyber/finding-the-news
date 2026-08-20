from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime


class HistoryItem(BaseModel):
    """Summary item for verification history listing."""

    id: str
    claim: str = Field(..., description="Original news claim text.")
    extracted_claim: Optional[str] = None
    verdict: str = Field(..., description="REAL | FAKE | MISLEADING | UNVERIFIED")
    confidence_score: int
    confidence_level: str
    input_type: str = Field(..., description="TEXT | VOICE | IMAGE | PDF | DOCX | PPTX | TXT")
    status: str = "COMPLETED"
    created_at: datetime


class HistoryResponse(BaseModel):
    """Response payload for GET /api/v1/history endpoint."""

    items: List[HistoryItem] = Field(default_factory=list)
    total: int = 0
    limit: int = 20
    offset: int = 0
