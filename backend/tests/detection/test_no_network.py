import socket

import pytest

from app.detection.engine import investigate
from app.detection.url_rules.analyzer import analyze_url


@pytest.fixture()
def block_network(monkeypatch):
    def _blocked(*_args, **_kwargs):
        raise AssertionError("Network access is not allowed during detection")

    monkeypatch.setattr(socket, "socket", _blocked)
    monkeypatch.setattr(socket, "create_connection", _blocked)
    return True


def test_analyze_url_no_network(block_network):
    analysis = analyze_url("https://example.com/phishing")
    assert analysis.host == "example.com"


def test_investigate_no_network(block_network):
    result = investigate(
        mode="message",
        message="Act now visit https://192.0.2.8/login and reply with your password",
        url=None,
        channel="sms",
    )
    assert result.findings
    assert result.urls
