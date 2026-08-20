import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.db.database import SessionLocal, init_db, Base, engine
from app.services.verification_repository import VerificationRepository

client = TestClient(app)

# Ensure fresh DB tables are initialized for testing
Base.metadata.create_all(bind=engine)

SAMPLE_PIPELINE_RESULT = {
    "claim": "Government announced complete ban on Instagram in India",
    "verdict_result": {
        "verdict": "FAKE",
        "confidence": {"score": 90, "level": "HIGH"},
        "claim_analysis": {"main_claim": "Instagram ban in India"},
        "explanation": "Fact checks confirm this statement is false.",
        "correct_answer": "The claim is false.",
        "what_actually_happened": "No ban was declared.",
        "event_details": {"date": "2026-08-15", "location": "India"},
        "conflict_analysis": {"has_conflict": False, "conflicts": []},
    },
    "search_data": {
        "sources": [
            {
                "publisher": "Alt News",
                "title": "Fact Check: Instagram Ban Misleading",
                "url": "https://altnews.in/fact-check-instagram-ban",
                "relation": "CONTRADICTS",
                "source_type": "FACT_CHECK",
                "evidence_passages": [{"passage": "Official spokespersons denied rumors.", "relevance_score": 0.9}],
            }
        ]
    },
}


def get_auth_token_for_test(email="history_test_user@example.com"):
    """Helper to register and login a test user, returning auth headers."""
    client.post(
        "/api/v1/auth/register",
        json={"email": email, "password": "Password123!", "display_name": "Test History User"},
    )
    login_res = client.post(
        "/api/v1/auth/login",
        json={"email": email, "password": "Password123!"},
    )
    token = login_res.json().get("access_token")
    return {"Authorization": f"Bearer {token}"}


def test_db_save_and_retrieve_verification():
    db = SessionLocal()
    try:
        session_obj = VerificationRepository.save_verification_result(
            db=db,
            claim="Government announced complete ban on Instagram in India",
            pipeline_result=SAMPLE_PIPELINE_RESULT,
            input_type="TEXT",
        )
        assert session_obj.id is not None
        assert session_obj.verdict == "FAKE"
        assert session_obj.confidence_score == 90
        assert len(session_obj.sources) == 1
        assert session_obj.sources[0].publisher == "Alt News"

        # Test single item retrieval
        loaded = VerificationRepository.get_verification_by_id(db, session_obj.id)
        assert loaded is not None
        assert loaded.original_claim == "Government announced complete ban on Instagram in India"
    finally:
        db.close()


def test_api_get_history_endpoint():
    headers = get_auth_token_for_test("history_user_1@example.com")
    response = client.get("/api/v1/history?limit=10&sort_by=newest", headers=headers)
    assert response.status_code == 200
    data = response.json()
    assert "items" in data
    assert "total" in data
    assert isinstance(data["items"], list)


def test_api_history_search_and_verdict_filter():
    headers = get_auth_token_for_test("history_user_2@example.com")
    response = client.get("/api/v1/history?search=Instagram&verdict=FAKE", headers=headers)
    assert response.status_code == 200
    data = response.json()
    for item in data["items"]:
        assert "instagram" in item["claim"].lower() or "instagram" in item["extracted_claim"].lower()
        assert item["verdict"] == "FAKE"


def test_api_get_single_verification_by_id():
    headers = get_auth_token_for_test("history_user_3@example.com")
    me = client.get("/api/v1/auth/me", headers=headers).json()
    user_id = me["id"]

    db = SessionLocal()
    try:
        saved = VerificationRepository.save_verification_result(
            db=db,
            claim="NASA satellite launch test",
            pipeline_result=SAMPLE_PIPELINE_RESULT,
            input_type="TEXT",
            user_id=user_id,
        )
        v_id = saved.id
    finally:
        db.close()

    response = client.get(f"/api/v1/history/{v_id}", headers=headers)
    assert response.status_code == 200
    data = response.json()
    assert data["id"] == v_id
    assert data["status"] == "FAKE"
    assert "analysisResult" in data


def test_api_delete_history_endpoint():
    headers = get_auth_token_for_test("history_user_4@example.com")
    me = client.get("/api/v1/auth/me", headers=headers).json()
    user_id = me["id"]

    db = SessionLocal()
    try:
        saved = VerificationRepository.save_verification_result(
            db=db,
            claim="Delete test claim",
            pipeline_result=SAMPLE_PIPELINE_RESULT,
            input_type="TEXT",
            user_id=user_id,
        )
        v_id = saved.id
    finally:
        db.close()

    # Delete request
    response = client.delete(f"/api/v1/history/{v_id}", headers=headers)
    assert response.status_code == 200
    assert response.json()["success"] is True

    # Confirm deletion
    get_res = client.get(f"/api/v1/history/{v_id}", headers=headers)
    assert get_res.status_code == 404


def test_sql_injection_defense():
    headers = get_auth_token_for_test("history_user_5@example.com")
    response = client.get("/api/v1/history?search=' OR '1'='1", headers=headers)
    assert response.status_code == 200
    # Should safely return 0 matching results without SQL error
    assert isinstance(response.json()["items"], list)
