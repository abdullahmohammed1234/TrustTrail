from app.config import TestConfig
from app.rate_limit import InMemoryRateLimiter, client_key_from_request, limiter


class StrictLimitConfig(TestConfig):
    RATE_LIMIT_PER_MINUTE = 2
    RATE_LIMIT_ENABLED = True


def test_client_key_prefers_forwarded_when_provided():
    assert client_key_from_request("10.0.0.1", "203.0.113.9, 10.0.0.1") == "203.0.113.9"
    assert client_key_from_request("10.0.0.1", None) == "10.0.0.1"


def test_in_memory_limiter_blocks_after_budget():
    local = InMemoryRateLimiter()
    assert local.check("a", limit=2)[0] is True
    assert local.check("a", limit=2)[0] is True
    allowed, remaining = local.check("a", limit=2)
    assert allowed is False
    assert remaining == 0


def test_investigate_rate_limited(app, client):
    limiter.reset()
    app.config.from_object(StrictLimitConfig)

    payload = {"mode": "message", "message": "hello campus newsletter"}
    assert client.post("/api/investigate", json=payload).status_code == 200
    assert client.post("/api/investigate", json=payload).status_code == 200
    blocked = client.post("/api/investigate", json=payload)
    assert blocked.status_code == 429
    body = blocked.get_json()
    assert body["error"]["code"] == "RATE_LIMITED"
    assert "hello campus newsletter" not in blocked.get_data(as_text=True)
