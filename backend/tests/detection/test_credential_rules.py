from app.detection.text_rules import credentials
from app.detection.types import RuleContext


def test_password_request():
    msg = "Please reply with your password to continue."
    findings = credentials.match(msg, RuleContext())
    assert any(f.rule_id == "credential_harvest.login_request" for f in findings)


def test_ssn_request():
    msg = "Send your social security number for verification."
    findings = credentials.match(msg, RuleContext())
    assert any(f.rule_id == "sensitive_data.request_id" for f in findings)
