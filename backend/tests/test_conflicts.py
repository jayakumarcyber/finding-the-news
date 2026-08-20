import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.services.conflict_service import ConflictAnalysisService

client = TestClient(app)

SAMPLE_AGREEING_SOURCES = [
    {
        "publisher": "Reuters",
        "title": "NASA Launches New Satellite Mission to Moon",
        "snippet": "NASA officials today announced the successful launch of the new lunar satellite.",
        "relation": "SUPPORTS",
        "source_type": "MAJOR_NEWS",
    },
    {
        "publisher": "BBC News",
        "title": "NASA Satellite Launch Successful",
        "snippet": "BBC confirms NASA launched its latest satellite mission into space.",
        "relation": "SUPPORTS",
        "source_type": "MAJOR_NEWS",
    },
]

SAMPLE_CONFLICTING_SOURCES = [
    {
        "publisher": "Tech Daily News",
        "title": "Government Completely Bans Instagram in India",
        "snippet": "Breaking report: India has banned Instagram nationwide affecting 200 million users.",
        "relation": "SUPPORTS",
        "source_type": "SECONDARY",
    },
    {
        "publisher": "Alt News Fact Check",
        "title": "Fact Check: No Ban Declared on Instagram in India",
        "snippet": "Official ministry spokespersons confirm no ban was announced. Rumors are false.",
        "relation": "CONTRADICTS",
        "source_type": "FACT_CHECK",
    },
]

SAMPLE_SAME_ORIGIN_SOURCES = [
    {
        "publisher": "News Wire Alpha",
        "title": "Government ministry releases new satellite policy guidelines today",
        "snippet": "Official press release: Government ministry releases new satellite policy guidelines today in New Delhi.",
        "relation": "SUPPORTS",
        "source_type": "SECONDARY",
    },
    {
        "publisher": "News Wire Beta",
        "title": "Government ministry releases new satellite policy guidelines today",
        "snippet": "Official press release: Government ministry releases new satellite policy guidelines today in New Delhi.",
        "relation": "SUPPORTS",
        "source_type": "SECONDARY",
    },
]


def test_no_conflict_high_agreement():
    res = ConflictAnalysisService.analyze_conflicts(
        "NASA launched a new satellite mission", SAMPLE_AGREEING_SOURCES
    )
    assert res.has_conflict is False
    assert res.agreement_level == "HIGH_AGREEMENT"
    assert len(res.conflicts) == 0


def test_direct_stance_contradiction():
    res = ConflictAnalysisService.analyze_conflicts(
        "Government banned Instagram in India", SAMPLE_CONFLICTING_SOURCES
    )
    assert res.has_conflict is True
    assert len(res.conflicts) >= 1
    assert res.conflicts[0].type in ["DIRECT_CONTRADICTION", "STATUS_CONFLICT"]
    # Fact Check source should resolve conflict
    assert res.conflicts[0].resolved is True
    assert "Alt News" in res.conflicts[0].resolution


def test_same_origin_syndication_detection():
    res = ConflictAnalysisService.analyze_conflicts(
        "Government satellite policy guidelines released", SAMPLE_SAME_ORIGIN_SOURCES
    )
    assert res.possible_same_origin_detected is True
    assert "same-origin" in res.summary.lower()


def test_api_conflicts_endpoint():
    response = client.post(
        "/api/v1/verify/conflicts",
        json={
            "claim": "Government banned Instagram in India",
            "sources": SAMPLE_CONFLICTING_SOURCES,
        },
    )
    assert response.status_code == 200
    data = response.json()
    assert "has_conflict" in data
    assert "agreement_level" in data
    assert "summary" in data
