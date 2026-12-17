"""Too-good-to-be-true scholarship / prize rules."""

from __future__ import annotations

import re

from app.detection.text_rules._util import findings_from_pattern
from app.detection.types import Finding, RuleContext

_PATTERN = re.compile(
    r"(?i)\b("
    r"guaranteed\s+scholarship|you(?:'ve| have)\s+won|"
    r"prize\s+(?:winner|awarded)|claim\s+your\s+(?:refund|prize|award)|"
    r"selected\s+for\s+(?:a\s+)?(?:free|guaranteed)\s+(?:grant|scholarship)|"
    r"refund\s+waiting.{0,20}verif"
    r")"
)


def match(message: str, ctx: RuleContext) -> list[Finding]:
    del ctx
    return findings_from_pattern(
        message=message,
        pattern=_PATTERN,
        rule_id="too_good.scholarship_guaranteed",
        category="too_good_to_be_true",
        title="Unsolicited prize, refund, or guaranteed award language",
        severity_hint="medium",
        confidence="medium",
        explanation=(
            "Unsolicited guarantees of scholarships, prizes, or refunds that require 'verification' "
            "are frequently used to lure students into credential or payment traps."
        ),
        technique="too_good_to_be_true",
        weight=14,
    )
