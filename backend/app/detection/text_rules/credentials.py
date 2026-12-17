"""Credential and sensitive data request rules."""

from __future__ import annotations

import re

from app.detection.text_rules._util import findings_from_pattern
from app.detection.types import Finding, RuleContext

_LOGIN_REQUEST = re.compile(
    r"(?i)\b("
    r"(?:reply|send|provide|confirm|verify|share|enter)\s+"
    r"(?:with\s+|us\s+|your\s+)?(?:your\s+)?"
    r"(?:password|passcode|otp|one[-\s]?time\s+code|2fa|two[-\s]?factor|"
    r"authentication\s+code|student\s+(?:id\s+)?(?:portal\s+)?(?:password|login|credentials)|"
    r"login\s+credentials|portal\s+password)|"
    r"(?:password|otp|2fa\s+code)\s+(?:is|required|needed)|"
    r"verify\s+your\s+(?:identity|account)\s+by\s+(?:sending|replying)"
    r")\b"
)

_SENSITIVE = re.compile(
    r"(?i)\b("
    r"(?:full\s+)?ssn|social\s+security\s+number|"
    r"routing\s+(?:and|&)\s+account|"
    r"bank\s+(?:account|routing)\s+number|"
    r"driver'?s?\s+license(?:\s+image|\s+photo)?|"
    r"upload\s+(?:a\s+)?(?:photo\s+of\s+)?(?:your\s+)?id"
    r")\b"
)


def match(message: str, ctx: RuleContext) -> list[Finding]:
    del ctx
    findings: list[Finding] = []
    findings.extend(
        findings_from_pattern(
            message=message,
            pattern=_LOGIN_REQUEST,
            rule_id="credential_harvest.login_request",
            category="credential_harvest",
            title="Credential or verification secret requested",
            severity_hint="high",
            confidence="high",
            explanation=(
                "The message asks for login secrets such as a password, OTP, or portal credentials. "
                "Legitimate campus services rarely request these over SMS, email, or chat."
            ),
            technique="credential_harvesting",
            weight=22,
        )
    )
    findings.extend(
        findings_from_pattern(
            message=message,
            pattern=_SENSITIVE,
            rule_id="sensitive_data.request_id",
            category="sensitive_data_request",
            title="Sensitive identity or banking data requested",
            severity_hint="high",
            confidence="high",
            explanation=(
                "Requests for SSN, bank routing/account numbers, or ID images are high-risk indicators. "
                "Verify any such request through an official published channel before responding."
            ),
            technique="credential_harvesting",
            weight=20,
        )
    )
    return findings
