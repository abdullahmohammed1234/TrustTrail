import json


def test_message_required(client):
    res = client.post("/api/investigate", json={"mode": "message"})
    assert res.status_code == 400
    body = res.get_json()
    assert body["error"]["code"] == "VALIDATION_ERROR"
    assert "message" not in json.dumps(body).lower() or body["error"]["message"]


def test_empty_message(client):
    res = client.post("/api/investigate", json={"mode": "message", "message": "   "})
    assert res.status_code == 400
    assert res.get_json()["error"]["code"] == "VALIDATION_ERROR"


def test_oversize_message(client, app):
    oversized = "a" * (app.config["MAX_MESSAGE_CHARS"] + 1)
    res = client.post("/api/investigate", json={"mode": "message", "message": oversized})
    assert res.status_code == 400
    assert res.get_json()["error"]["code"] == "VALIDATION_ERROR"
    # Error must not echo the oversized body
    assert oversized not in res.get_data(as_text=True)


def test_bad_mode(client):
    res = client.post("/api/investigate", json={"mode": "fax", "message": "hello"})
    assert res.status_code == 400
    assert res.get_json()["error"]["code"] == "UNSUPPORTED_MODE"


def test_javascript_url_rejected(client):
    res = client.post(
        "/api/investigate",
        json={"mode": "url", "url": "javascript:alert(1)"},
    )
    assert res.status_code == 400
    data = res.get_json()
    assert data["error"]["code"] == "VALIDATION_ERROR"
    assert "javascript:alert(1)" not in res.get_data(as_text=True)


def test_url_mode_rejects_message(client):
    res = client.post(
        "/api/investigate",
        json={"mode": "url", "url": "https://example.com", "message": "not allowed"},
    )
    assert res.status_code == 400


def test_url_mode_requires_url(client):
    res = client.post("/api/investigate", json={"mode": "url"})
    assert res.status_code == 400


def test_null_byte_rejected(client):
    res = client.post(
        "/api/investigate",
        json={"mode": "message", "message": "hello\x00world"},
    )
    assert res.status_code == 400


def test_non_json_rejected(client):
    res = client.post(
        "/api/investigate",
        data="not-json",
        content_type="text/plain",
    )
    assert res.status_code == 400


def test_malformed_url(client):
    res = client.post(
        "/api/investigate",
        json={"mode": "url", "url": "http:///nohost"},
    )
    assert res.status_code == 400


def test_valid_url_mode(client):
    res = client.post(
        "/api/investigate",
        json={"mode": "url", "url": "https://example.com/path"},
    )
    assert res.status_code == 200
    data = res.get_json()
    assert data["mode"] == "url"
    assert data["highlightEncoding"] == "unicode-codepoint"
    assert data["input"]["messageLength"] == 0
    assert "message" not in data["input"]
