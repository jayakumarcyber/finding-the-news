import pytest
from unittest.mock import patch
from app.utils.ssrf_protector import is_safe_url
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_ssrf_forbidden_schemes():
    assert is_safe_url("file:///etc/passwd")[0] is False
    assert is_safe_url("javascript:alert(1)")[0] is False
    assert is_safe_url("ftp://example.com/file")[0] is False
    assert is_safe_url("data:text/html,hello")[0] is False


def test_ssrf_forbidden_loopback_and_internal():
    assert is_safe_url("http://localhost")[0] is False
    assert is_safe_url("http://127.0.0.1")[0] is False
    assert is_safe_url("http://127.0.0.1:8000/api/v1/health")[0] is False
    assert is_safe_url("http://0.0.0.0")[0] is False
    assert is_safe_url("http://server.local")[0] is False


def test_ssrf_forbidden_private_and_cloud_metadata():
    assert is_safe_url("http://192.168.1.1")[0] is False
    assert is_safe_url("http://10.0.0.1")[0] is False
    assert is_safe_url("http://172.16.0.1")[0] is False
    assert is_safe_url("http://169.254.169.254")[0] is False
    assert is_safe_url("http://169.254.169.254/latest/meta-data/")[0] is False


def test_ssrf_valid_public_urls():
    with patch("socket.getaddrinfo", return_value=[(None, None, None, None, ("93.184.216.34", 80))]):
        assert is_safe_url("https://reuters.com")[0] is True
        assert is_safe_url("https://nasa.gov/news")[0] is True
        assert is_safe_url("http://bbc.com/article/123")[0] is True


def test_ssrf_endpoint_protection():
    response = client.post("/api/v1/sources/extract", json={"url": "http://127.0.0.1:8000/api/v1/health"})
    assert response.status_code == 400
    assert "SSRF Protection Error" in response.json()["detail"]
