from app.detection.text_rules import urgency
from app.detection.types import RuleContext


def test_act_now_rule():
    msg = "Please act now to protect your account."
    findings = urgency.match(msg, RuleContext())
    assert any(f.rule_id == "urgency.act_now" for f in findings)
    f = next(f for f in findings if f.rule_id == "urgency.act_now")
    ev = f.evidence[0]
    assert msg[ev.start:ev.end].lower() in msg.lower()
    assert ev.quote.lower() in msg.lower()


def test_account_closure_rule():
    msg = "Your account will be suspended within one day."
    findings = urgency.match(msg, RuleContext())
    assert any(f.rule_id == "urgency.account_closure" for f in findings)
