"""
Tests for the CORS policy: only the local frontend may call the API from a browser.
"""
import pytest


def preflight(client, origin):
    return client.options(
        "/api/inventory",
        headers={"Origin": origin, "Access-Control-Request-Method": "GET"},
    )


@pytest.mark.parametrize("origin", ["http://localhost:3000", "http://127.0.0.1:3000"])
def test_local_frontend_origin_is_allowed(client, origin):
    response = preflight(client, origin)

    assert response.status_code == 200
    assert response.headers["access-control-allow-origin"] == origin


def test_foreign_origin_is_rejected(client):
    response = preflight(client, "http://evil.example")

    assert "access-control-allow-origin" not in response.headers
