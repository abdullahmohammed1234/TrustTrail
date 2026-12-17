"""Authority / office impersonation language."""

from __future__ import annotations

import re

from app.detection.text_rules._util import findings_from_pattern
from app.detection.types import Finding, RuleContext

_PATTERN = re.compile(
    r"(?i)\b("
    r"(?:this\s+is|from|we\s+are|calling\s+from)\s+(?:the\s+)?"
    r"(?:it\s+help\s*desk|it\s+(?:desk|department|support)|financial\s+aid(?:\s+office)?|"
    r"registrar|dean(?:'?s)?\s+office|campus\s+police|campus\s+security|payroll|bursar|"
    r"university\s+(?:it|billing|help\s*desk))|"
    r"(?:it\s+help\s*desk|financial\s+aid\s+office|campus\s+security)\s+"
    r"(?:here|notified|requires?|needs?)"
    r")"
)


def match(message: str, ctx: RuleContext) -> list[Finding]:
    del ctx
    return findings_from_pattern(
        message=message,
        pattern=_PATTERN,
        rule_id="impersonation.authority",
        category="impersonation",
        title="Claims of campus or authority office identity",
        severity_hint="medium",
        confidence="medium",
        explanation=(
            "The message claims to represent a trusted campus office. Impersonation is a common "
            "prelude to credential harvesting. Verify using published contact details, not reply paths."
        ),
        technique="brand_impersonation",
        weight=12,
    )
