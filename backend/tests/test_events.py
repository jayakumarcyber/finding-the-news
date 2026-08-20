import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.services.event_service import EventIntelligenceService

client = TestClient(app)

SAMPLE_EVENT_SOURCES = [
    {
        "publisher": "Reuters",
        "title": "Government Proposed New Satellite Policy in New Delhi",
        "snippet": "On August 15, 2026, the government proposed a new satellite framework policy in New Delhi.",
        "publishedDate": "2026-08-16",
        "relation": "SUPPORTS",
        "source_type": "MAJOR_NEWS",
    },
    {
        "publisher": "BBC News",
        "title": "Ministry Announced Official Satellite Framework Approval",
        "snippet": "The Ministry of Information announced approval of the satellite policy guidelines.",
        "publishedDate": "2026-08-18",
        "relation": "SUPPORTS",
        "source_type": "MAJOR_NEWS",
    },
]


def test_entity_extraction_and_normalization():
    res = EventIntelligenceService.analyze_event_intelligence(
        "PM Narendra Modi announced new policy in India for Instagram", SAMPLE_EVENT_SOURCES
    )
    assert len(res.entities) >= 1
    entity_names = [e.name for e in res.entities]
    assert any(name in entity_names for name in ["Instagram", "India", "Narendra Modi"])


def test_event_status_precision():
    res = EventIntelligenceService.analyze_event_intelligence(
        "Government proposed new policy and later announced approval", SAMPLE_EVENT_SOURCES
    )
    assert len(res.events) >= 2
    statuses = [e.status for e in res.events]
    assert "PROPOSED" in statuses
    assert "ANNOUNCED" in statuses or "APPROVED" in statuses


def test_event_date_vs_publication_date_separation():
    res = EventIntelligenceService.analyze_event_intelligence(
        "Policy announced on August 15, 2026", SAMPLE_EVENT_SOURCES
    )
    first_event = res.events[0]
    # Event date should extract "2026-08-15" from text, NOT publishedDate "2026-08-16"
    assert first_event.date == "2026-08-15"


def test_timeline_chronological_ordering():
    res = EventIntelligenceService.analyze_event_intelligence(
        "Satellite framework policy", SAMPLE_EVENT_SOURCES
    )
    assert len(res.timeline) >= 1
    # Dated events must come before undated events
    dated = [t for t in res.timeline if t.date is not None]
    if len(dated) >= 2:
        assert dated[0].date <= dated[1].date


def test_api_events_endpoint():
    response = client.post(
        "/api/v1/verify/events",
        json={
            "claim": "Government proposed new satellite policy in New Delhi",
            "sources": SAMPLE_EVENT_SOURCES,
        },
    )
    assert response.status_code == 200
    data = response.json()
    assert "entities" in data
    assert "events" in data
    assert "timeline" in data
    assert "summary" in data
