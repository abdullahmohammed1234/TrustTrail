from tests.conftest import read_sample


def test_benign_fixture_severity(client):
    text = read_sample("benign_newsletter.txt")
    res = client.post(
        "/api/investigate",
        json={"mode": "message", "message": text, "channel": "email"},
    )
    assert res.status_code == 200
    data = res.get_json()
    assert data["severity"] in {"info", "low"}
    assert data["riskScore"] <= 34
    assert data["disclaimer"]
    assert "message" not in data


def test_suspicious_finaid_high(client):
    text = read_sample("suspicious_finaid_sms.txt")
    res = client.post(
        "/api/investigate",
        json={"mode": "message", "message": text, "channel": "sms"},
    )
    assert res.status_code == 200
    data = res.get_json()
    assert data["severity"] in {"high", "critical"}
    assert data["riskScore"] >= 60
    rule_ids = {f["ruleId"] for f in data["findings"]}
    assert "urgency.act_now" in rule_ids or "urgency.account_closure" in rule_ids
    assert "credential_harvest.login_request" in rule_ids
    assert data["highlights"]
    assert data["urls"]


def test_critical_giftcard_combo(client):
    text = read_sample("critical_giftcard_phish.txt")
    res = client.post(
        "/api/investigate",
        json={"mode": "message", "message": text, "channel": "sms"},
    )
    assert res.status_code == 200
    data = res.get_json()
    assert data["severity"] in {"high", "critical"}
    assert data["riskScore"] >= 60
    categories = {f["category"] for f in data["findings"]}
    assert "payment_pressure" in categories
    assert "credential_harvest" in categories
    # Synergy should appear in breakdown when both present
    contrib_rules = {c["ruleId"] for c in data["breakdown"]["contributions"]}
    assert "synergy.credential_payment" in contrib_rules
    assert data["recommendations"]
    assert data["techniques"]
