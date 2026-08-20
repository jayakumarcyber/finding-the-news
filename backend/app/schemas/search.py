from pydantic import BaseModel, Field
from typing import List, Optional
from app.schemas.source_extraction import EvidencePassage


class SearchRequest(BaseModel):
    """Claim search request schema."""

    claim: str = Field(
        ...,
        min_length=10,
        max_length=1000,
        description="The news headline or claim statement to search and evaluate.",
    )


class SearchSource(BaseModel):
    """Normalized search result source schema."""

    title: str
    url: str
    publisher: Optional[str] = None
    published_at: Optional[str] = None
    snippet: Optional[str] = None
    source_type: str = Field(
        ...,
        description="Categorized domain category: OFFICIAL, MAJOR_NEWS, FACT_CHECK, SPECIALIZED, SECONDARY, UNKNOWN"
    )
    relevance_score: float = Field(
        ...,
        ge=0.0,
        le=1.0,
        description="Deterministic relevance metric normalized between 0.0 and 1.0"
    )
    # Phase 5 Deep Extraction Fields
    retrieval_status: str = Field(
        default="PENDING",
        description="Retrieval status: FETCHED, BLOCKED, TIMEOUT, NOT_FOUND, UNSUPPORTED_CONTENT, TOO_LARGE, ERROR, PENDING"
    )
    canonical_url: Optional[str] = None
    author: Optional[str] = None
    content_length: Optional[int] = None
    evidence_passages: List[EvidencePassage] = Field(default_factory=list)


class SearchMetadata(BaseModel):
    """Execution metrics metadata."""

    search_duration_ms: int
    queries_used: int
    sources_found: int
    successful_queries: int
    failed_queries: int
    status: str


class SearchResponse(BaseModel):
    """Structured evidence search response schema."""

    claim: str
    queries: List[str]
    sources: List[SearchSource]
    total_sources: int
    search_completed: bool
    metadata: SearchMetadata
