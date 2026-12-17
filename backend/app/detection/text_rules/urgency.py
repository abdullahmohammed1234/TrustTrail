"""Urgency / pressure language rules."""

from __future__ import annotations

import re

from app.detection.text_rules._util import findings_from_pattern
from app.detection.types import Finding, RuleContext

_ACT_NOW = re.compile(
    r"(?i)\b("
    r"act\s+now|immediately|within\s+24\s+hours|within\s+48\s+hours|"
    r"final\s+notice|urgent(?:ly)?|right\s+away|expires?\s+today|"
    r"limited\s+time|respond\s+immediately"
    r")\b"
)

_ACCOUNT_CLOSURE = re.compile(
    r"(?i)\b("
    r"account\s+will\s+be\s+(?:closed|suspended|locked|terminated)|"
    r"(?:closed|suspended|locked)\s+within|"
    r"suspend(?:ed)?\s+your\s+account|"
    r"lock(?:ed)?\s+your\s+(?:account|portal)"
    r")\b"
)


def match(message: str, ctx: RuleContext) -> list[Finding]:
    del ctx
    findings: list[Finding] = []
    findings.extend(
        findings_from_pattern(
            message=message,
            pattern=_ACT_NOW,
            rule_id="urgency.act_now",
            category="urgency",
            title="Urgency or deadline pressure language",
            severity_hint="medium",
            confidence="medium",
            explanation=(
                "The message uses time pressure language commonly seen in phishing and social "
                "engineering. Legitimate campus offices rarely demand immediate action over SMS or chat."
            ),
            technique="urgency_bait",
            weight=12,
        )
    )
    findings.extend(
        findings_from_pattern(
            message=message,
            pattern=_ACCOUNT_CLOSURE,
            rule_id="urgency.account_closure",
            category="urgency",
            title="Threatened account closure or lockout",
            severity_hint="medium",
            confidence="high",
            explanation=(
                "Threats that an account will be closed, suspended, or locked are a common tactic "
                "to rush recipients into unsafe actions. Treat this as a suspicious indicator."
            ),
            technique="urgency_bait",
            weight=14,
        )
    )
    return findings
