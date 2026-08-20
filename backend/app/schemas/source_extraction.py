from pydantic import BaseModel, Field
from typing import List, Optional


class EvidencePassage(BaseModel):
    """Extracted claim-relevant passage schema."""

    source_url: str
    publisher: Optional[str] = None
    title: Optional[str] = None
    passage: str
    relevance_score: float = Field(..., ge=0.0, le=1.0)


class SourceExtractionRequest(BaseModel):
    """Source URL content extraction request schema."""

    url: str = Field(..., description="The HTTP/HTTPS webpage URL to extract content from.")


class SourceExtractionResponse(BaseModel):
    """Source content extraction response schema."""

    url: str
    canonical_url: Optional[str] = None
    retrieval_status: str = Field(
        ...,
        description="Retrieval status: FETCHED, BLOCKED, TIMEOUT, NOT_FOUND, UNSUPPORTED_CONTENT, TOO_LARGE, ERROR"
    )
    title: Optional[str] = None
    publisher: Optional[str] = None
    author: Optional[str] = None
    published_at: Optional[str] = None
    content_length: int = 0
    main_text: Optional[str] = None
    evidence_passages: List[EvidencePassage] = Field(default_factory=list)
