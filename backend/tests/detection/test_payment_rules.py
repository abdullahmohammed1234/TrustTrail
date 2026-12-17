from app.detection.text_rules import payment
from app.detection.types import RuleContext


def test_gift_card():
    msg = "Pay the balance using gift cards today."
    findings = payment.match(msg, RuleContext())
    assert any(f.rule_id == "payment_pressure.gift_card" for f in findings)


def test_tuition():
    msg = "You must pay tuition fees before midnight via this link."
    findings = payment.match(msg, RuleContext())
    assert any(f.rule_id == "payment_pressure.tuition_exception" for f in findings)
