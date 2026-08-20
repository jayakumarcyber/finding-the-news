import uuid
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import select
from app.main import app
from app.db.database import SessionLocal, init_db
from app.db.models import User
from app.services.verification_repository import VerificationRepository

client = TestClient(app)

# Ensure DB tables are initialized
init_db()

SAMPLE_PIPELINE_RESULT = {
    "claim": "User A private claim",
    "verdict_result": {
        "verdict": "REAL",
        "confidence": {"score": 85, "level": "HIGH"},
        "claim_analysis": {"main_claim": "User A claim"},
        "explanation": "Verified report.",
        "correct_answer": "Supported.",
        "event_details": {"date": "2026-08-20"},
    },
    "search_data": {"sources": []},
}


def test_user_registration_and_login_flow():
    test_email = f"flow_user_{uuid.uuid4().hex[:8]}@example.com"
    # 1. Registration
    reg_response = client.post(
        "/api/v1/auth/register",
        json={
            "email": test_email,
            "password": "SecurePassword123!",
            "display_name": "Test User A",
        },
    )
    assert reg_response.status_code == 201
    user_data = reg_response.json()
    assert "id" in user_data
    assert user_data["email"] == test_email
    assert "password_hash" not in user_data

    # Verify database does not store plaintext password
    db = SessionLocal()
    try:
        user_in_db = db.scalar(select(User).where(User.email == test_email))
        assert user_in_db is not None
        assert "SecurePassword123!" not in user_in_db.password_hash
    finally:
        db.close()

    # 2. Duplicate Registration Rejection
    dup_res = client.post(
        "/api/v1/auth/register",
        json={
            "email": test_email,
            "password": "AnotherPassword123!",
            "display_name": "Test User Duplicate",
        },
    )
    assert dup_res.status_code == 400

    # 3. Login Success
    login_res = client.post(
        "/api/v1/auth/login",
        json={
            "email": test_email,
            "password": "SecurePassword123!",
        },
    )
    assert login_res.status_code == 200
    token_data = login_res.json()
    assert "access_token" in token_data
    assert token_data["token_type"] == "bearer"
    token = token_data["access_token"]

    # 4. Get Profile (/auth/me)
    me_res = client.get(
        "/api/v1/auth/me",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert me_res.status_code == 200
    assert me_res.json()["email"] == test_email


def test_user_login_failure():
    login_res = client.post(
        "/api/v1/auth/login",
        json={
            "email": f"nonexistent_{uuid.uuid4().hex[:8]}@example.com",
            "password": "WrongPassword123!",
        },
    )
    assert login_res.status_code == 401
    assert login_res.json()["detail"] == "Invalid email or password."


def test_history_user_isolation_and_idor_protection():
    email_a = f"iso_usera_{uuid.uuid4().hex[:8]}@example.com"
    email_b = f"iso_userb_{uuid.uuid4().hex[:8]}@example.com"

    # Register User A & User B
    client.post(
        "/api/v1/auth/register",
        json={"email": email_a, "password": "Password123!", "display_name": "User A"},
    )
    client.post(
        "/api/v1/auth/register",
        json={"email": email_b, "password": "Password123!", "display_name": "User B"},
    )

    # Login User A
    token_a = client.post(
        "/api/v1/auth/login", json={"email": email_a, "password": "Password123!"}
    ).json()["access_token"]

    # Login User B
    token_b = client.post(
        "/api/v1/auth/login", json={"email": email_b, "password": "Password123!"}
    ).json()["access_token"]

    # Get User A's ID
    me_a = client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {token_a}"}).json()
    user_a_id = me_a["id"]

    # Save a verification owned by User A
    db = SessionLocal()
    try:
        saved_session = VerificationRepository.save_verification_result(
            db=db,
            claim="User A secret verification claim",
            pipeline_result=SAMPLE_PIPELINE_RESULT,
            input_type="TEXT",
            user_id=user_a_id,
        )
        v_id_a = saved_session.id
    finally:
        db.close()

    # User A GET /history ➔ Should contain the record
    res_a = client.get("/api/v1/history", headers={"Authorization": f"Bearer {token_a}"})
    assert res_a.status_code == 200
    claims_a = [item["claim"] for item in res_a.json()["items"]]
    assert "User A secret verification claim" in claims_a

    # User B GET /history ➔ Should NOT contain User A's record
    res_b = client.get("/api/v1/history", headers={"Authorization": f"Bearer {token_b}"})
    assert res_b.status_code == 200
    claims_b = [item["claim"] for item in res_b.json()["items"]]
    assert "User A secret verification claim" not in claims_b

    # User B IDOR Attack: GET /history/{v_id_a} ➔ Must return 404 Not Found!
    idor_get = client.get(f"/api/v1/history/{v_id_a}", headers={"Authorization": f"Bearer {token_b}"})
    assert idor_get.status_code == 404

    # User B IDOR Attack: DELETE /history/{v_id_a} ➔ Must return 404 Not Found!
    idor_del = client.delete(f"/api/v1/history/{v_id_a}", headers={"Authorization": f"Bearer {token_b}"})
    assert idor_del.status_code == 404

    # User A DELETE /history/{v_id_a} ➔ Should succeed
    del_a = client.delete(f"/api/v1/history/{v_id_a}", headers={"Authorization": f"Bearer {token_a}"})
    assert del_a.status_code == 200
