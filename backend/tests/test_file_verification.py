import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.services.file_processor import validate_file_magic_bytes, process_uploaded_file
from app.services.claim_extractor import extract_claims_from_text

client = TestClient(app)


def test_magic_bytes_valid_jpeg():
    fake_jpeg = b"\xff\xd8\xff\xe0\x00\x10JFIF" + b"\x00" * 50
    is_valid, f_type, msg = validate_file_magic_bytes("news_screenshot.jpg", fake_jpeg)
    assert is_valid is True
    assert f_type == "IMAGE"


def test_magic_bytes_valid_png():
    fake_png = b"\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR" + b"\x00" * 50
    is_valid, f_type, msg = validate_file_magic_bytes("screenshot.png", fake_png)
    assert is_valid is True
    assert f_type == "IMAGE"


def test_magic_bytes_valid_pdf():
    fake_pdf = b"%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj"
    is_valid, f_type, msg = validate_file_magic_bytes("document.pdf", fake_pdf)
    assert is_valid is True
    assert f_type == "PDF"


def test_magic_bytes_mismatch_rejection():
    # Executable / text content renamed as .jpg
    fake_executable = b"MZ\x90\x00\x03\x00\x00\x00\x04\x00\x00\x00\xff\xff\x00\x00"
    is_valid, f_type, msg = validate_file_magic_bytes("malicious.jpg", fake_executable)
    assert is_valid is False
    assert "does not match JPEG signature" in msg


def test_oversized_file_rejection():
    # 11MB payload exceeding 10MB limit
    big_payload = b"\x00" * (11 * 1024 * 1024)
    is_valid, f_type, msg = validate_file_magic_bytes("large_file.txt", big_payload)
    assert is_valid is False
    assert "exceeds the maximum allowed size" in msg


def test_path_traversal_defense():
    txt_content = b"The government has announced a complete ban on Instagram in India."
    response = process_uploaded_file("../../../etc/passwd", txt_content)
    assert response.filename == "passwd"
    assert response.file_type == "TXT"


def test_txt_text_and_claim_extraction():
    txt_bytes = (
        "BREAKING NEWS REPORT\n"
        "The government has announced a complete ban on Instagram in India starting tomorrow.\n"
        "Official ministry spokespersons confirmed the statement today.\n"
    ).encode("utf-8")

    res = process_uploaded_file("statement.txt", txt_bytes)
    assert res.file_type == "TXT"
    assert "complete ban on Instagram" in res.extraction.extracted_text
    assert len(res.claims) >= 1
    assert any("Instagram" in c.text or "confirmed" in c.text for c in res.claims)


def test_claim_candidate_ranking():
    sample_text = (
        "Home Page menu\n"
        "The government confirmed a new satellite launch policy in New Delhi.\n font"
        "Copyright 2026\n"
    )
    claims = extract_claims_from_text(sample_text)
    assert len(claims) >= 1
    assert "satellite launch policy" in claims[0]["text"]
    assert claims[0]["relevance_score"] >= 0.5


def test_api_verify_file_endpoint():
    txt_bytes = b"NASA officials today announced a new lunar satellite mission launch."
    response = client.post(
        "/api/v1/verify/file",
        files={"file": ("lunar_announcement.txt", txt_bytes, "text/plain")},
    )
    assert response.status_code == 200
    data = response.json()
    assert data["filename"] == "lunar_announcement.txt"
    assert data["file_type"] == "TXT"
    assert "lunar satellite mission" in data["extraction"]["extracted_text"]
    assert len(data["claims"]) >= 1
