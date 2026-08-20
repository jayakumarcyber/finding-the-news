import pytest
from app.core.config import Settings
from app.services.ai_service import EvidenceAnalysisService
from app.services.assistant_service import VoiceAssistantService


def test_groq_config_defaults():
    """Verify Groq settings exist and have valid defaults."""
    s = Settings()
    assert hasattr(s, "GROQ_API_KEY")
    assert hasattr(s, "GROQ_MODEL")
    assert hasattr(s, "AI_PROVIDER")
    assert s.GROQ_MODEL == "llama-3.3-70b-versatile"


@pytest.mark.anyio
async def test_ai_service_fallback_when_groq_fails(monkeypatch):
    """Verify EvidenceAnalysisService falls back to heuristic analysis when Groq fails or key invalid."""
    monkeypatch.setattr("app.core.config.settings.GROQ_API_KEY", "gsk_invalid_test_key")
    monkeypatch.setattr("app.core.config.settings.ANTHROPIC_API_KEY", "")

    # Should safely catch exception and fall back to heuristic
    res = await EvidenceAnalysisService.analyze_claim_and_evidence(
        claim="Test Groq fallback claim",
        sources=[
            {
                "url": "https://example.com/test",
                "title": "Official Statement",
                "snippet": "Official statement confirms test claim.",
                "source_type": "OFFICIAL",
            }
        ],
    )
    assert res.verdict in ("REAL", "FAKE", "MISLEADING", "UNVERIFIED")


@pytest.mark.anyio
async def test_assistant_service_fallback_when_groq_fails(monkeypatch):
    """Verify VoiceAssistantService falls back to heuristic answer when Groq fails or key invalid."""
    monkeypatch.setattr("app.core.config.settings.GROQ_API_KEY", "gsk_invalid_test_key")
    monkeypatch.setattr("app.core.config.settings.ANTHROPIC_API_KEY", "")

    v_res = {
        "status": "REAL",
        "explanation": "Evidence supports claim.",
        "claimText": "Test Groq claim",
        "sources": [{"publisher": "Reuters", "title": "Test news"}],
    }

    res = await VoiceAssistantService.ask_assistant("Why was this claim verified as real?", v_res)
    assert res.answer is not None
    assert res.grounded is True
