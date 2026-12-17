from app.detection.text_rules import channel, impersonation, obfuscation, too_good
from app.detection.types import RuleContext


def test_impersonation():
    msg = "This is the IT Help Desk. Please verify your account."
    findings = impersonation.match(msg, RuleContext())
    assert any(f.rule_id == "impersonation.authority" for f in findings)


def test_too_good():
    msg = "You have been selected for a guaranteed scholarship. Claim now."
    findings = too_good.match(msg, RuleContext())
    assert any(f.rule_id == "too_good.scholarship_guaranteed" for f in findings)


def test_spaced_password():
    msg = "Send your p a s s w o r d today"
    findings = obfuscation.match(msg, RuleContext())
    assert any(f.rule_id == "obfuscation.spaced_words" for f in findings)


def test_channel_mismatch():
    msg = "Reply with your password please"
    findings = channel.match(msg, RuleContext(channel="sms"))
    assert any(f.rule_id == "channel.mismatch_hint" for f in findings)
    assert channel.match(msg, RuleContext(channel="email")) == []
