from pydantic import BaseModel, Field
from typing import List, Optional, Literal

EntityType = Literal[
    "PERSON",
    "ORGANIZATION",
    "LOCATION",
    "COUNTRY",
    "CITY",
    "GOVERNMENT_BODY",
    "COMPANY",
    "PRODUCT",
    "PLATFORM",
    "EVENT",
    "POLICY",
    "LAW",
    "COURT_CASE",
]

EventType = Literal[
    "ANNOUNCEMENT",
    "DECISION",
    "APPROVAL",
    "PROPOSAL",
    "LAW",
    "POLICY",
    "INCIDENT",
    "ACCIDENT",
    "ARREST",
    "COURT_RULING",
    "LAUNCH",
    "BAN",
    "RESTRICTION",
    "ELECTION_EVENT",
    "PROTEST",
    "DISCOVERY",
    "REPORT",
    "STATEMENT",
    "OTHER",
]

EventStatus = Literal[
    "PROPOSED",
    "ANNOUNCED",
    "APPROVED",
    "IMPLEMENTED",
    "DENIED",
    "REJECTED",
    "ONGOING",
    "COMPLETED",
    "CANCELLED",
    "UNKNOWN",
]


class Entity(BaseModel):
    """Represents an extracted entity grounded in evidence."""

    id: str
    name: str
    type: EntityType
    normalized_name: str
    confidence: float = Field(default=0.8, ge=0.0, le=1.0, description="Extraction confidence score.")
    evidence_refs: List[str] = Field(default_factory=list, description="IDs of supporting evidence passages.")


class TimelineEvent(BaseModel):
    """Represents a discrete event in the chronological timeline."""

    id: str
    type: EventType = "STATEMENT"
    title: str
    description: str
    status: EventStatus = "UNKNOWN"
    date: Optional[str] = Field(default=None, description="Normalized event date YYYY-MM-DD if supported by evidence.")
    time: Optional[str] = Field(default=None, description="Normalized event time HH:MM if supported by evidence.")
    original_date_expression: Optional[str] = Field(default=None, description="Original raw date text from source (e.g., 'yesterday').")
    location: Optional[str] = None
    people: List[str] = Field(default_factory=list)
    organizations: List[str] = Field(default_factory=list)
    evidence_refs: List[str] = Field(default_factory=list)
    confidence: float = Field(default=0.8, ge=0.0, le=1.0)
    has_date_conflict: bool = False


class EventRelationship(BaseModel):
    """Represents a relationship between events."""

    source_event_id: str
    target_event_id: str
    relation: Literal["PRECEDES", "FOLLOWS", "CAUSES", "RESULTS_IN", "ANNOUNCES", "IMPLEMENTS", "RESPONDS_TO", "CONTRADICTS", "RELATED_TO"]
    description: str


class EventIntelligenceResult(BaseModel):
    """Complete Event Intelligence & Timeline Reconstruction Result Schema."""

    entities: List[Entity] = Field(default_factory=list)
    events: List[TimelineEvent] = Field(default_factory=list)
    timeline: List[TimelineEvent] = Field(default_factory=list)
    relationships: List[EventRelationship] = Field(default_factory=list)
    summary: str = Field(default="Event intelligence reconstructed from evidence.")


class EventIntelligenceRequest(BaseModel):
    """Request payload for POST /api/v1/verify/events endpoint."""

    claim: str = Field(..., min_length=5, description="The news claim to evaluate.")
    sources: List[dict] = Field(..., description="List of collected evidence sources.")
