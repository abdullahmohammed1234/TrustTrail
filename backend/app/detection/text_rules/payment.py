"""Payment pressure rules."""

from __future__ import annotations

import re

from app.detection.text_rules._util import findings_from_pattern
from app.detection.types import Finding, RuleContext

_GIFT_CARD = re.compile(
    r"(?i)\b("
    r"gift\s*cards?|itunes\s+card|google\s+play\s+card|"
    r"steam\s+card|cryptocurrency|bitcoin|btc|wire\s+transfer|"
    r"western\s+union|zelle\s+payment|cashapp|cash\s+app|"
    r"pay\s+with\s+(?:gift\s*cards?|crypto|bitcoin)"
    r")\b"
)

_TUITION = re.compile(
    r"(?i)\b("
    r"(?:tuition|fees?|housing\s+balance|outstanding\s+balance).{0,40}"
    r"(?:pay|payment|settle|clear)|"
    r"(?:pay|payment|settle).{0,40}"
    r"(?:tuition|fees?|housing\s+balance)|"
    r"urgent(?:ly)?\s+(?:pay|payment).{0,30}(?:tuition|fees?)"
    r")"
)


def match(message: str, ctx: RuleContext) -> list[Finding]:
    del ctx
    findings: list[Finding] = []
    findings.extend(
        findings_from_pattern(
            message=message,
            pattern=_GIFT_CARD,
            rule_id="payment_pressure.gift_card",
            category="payment_pressure",
            title="Unusual payment method pressure",
            severity_hint="high",
            confidence="high",
            explanation=(
                "Requests to pay with gift cards, cryptocurrency, or irreversible wire methods are "
                "strongly associated with scams. Campus billing almost never uses these channels."
            ),
            technique="payment_redirect",
            weight=24,
        )
    )
    findings.extend(
        findings_from_pattern(
            message=message,
            pattern=_TUITION,
            rule_id="payment_pressure.tuition_exception",
            category="payment_pressure",
            title="Urgent tuition or fee payment framing",
            severity_hint="medium",
            confidence="medium",
            explanation=(
                "Urgent tuition or fee payment requests sent outside official portals are a common "
                "student-targeted scam pattern. Confirm balances only through official school systems."
            ),
            technique="payment_redirect",
            weight=16,
        )
    )
    return findings
