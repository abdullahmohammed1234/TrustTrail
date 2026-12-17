import logging

from app.logging_utils import FORBIDDEN_LOG_KEYS, log_investigation_event, safe_log_extra


def test_safe_log_extra_strips_message():
    extra = safe_log_extra(message="SECRET BODY", mode="message", messageLength=11)
    assert "message" not in extra
    assert extra["mode"] == "message"
    assert extra["messageLength"] == 11


def test_forbidden_keys_covered():
    assert "message" in FORBIDDEN_LOG_KEYS
    assert "raw_message" in FORBIDDEN_LOG_KEYS


def test_investigate_response_does_not_echo_message(client):
    secret = "UNIQUE_SECRET_TOKEN_XYZ_reply with your password"
    res = client.post(
        "/api/investigate",
        json={"mode": "message", "message": secret},
    )
    assert res.status_code == 200
    raw = res.get_data(as_text=True)
    assert secret not in raw
    data = res.get_json()
    assert "message" not in data
    assert "message" not in data.get("input", {})


def test_log_investigation_event_no_body(caplog):
    logger = logging.getLogger("trusttrail.test.privacy")
    with caplog.at_level(logging.INFO, logger="trusttrail.test.privacy"):
        log_investigation_event(
            logger,
            investigation_id="abc",
            mode="message",
            message_length=42,
        )
    # Recorded message text of the log record should not contain a submission body key dump
    assert "UNIQUE_SECRET" not in caplog.text
    assert "investigation_event" in caplog.text
