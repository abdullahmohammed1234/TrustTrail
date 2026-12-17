"""Channel mismatch hints (advisory)."""

from __future__ import annotations

import re

from app.detection.types import Evidence, Finding, RuleContext

_PASSWORDISH = re.compile(
    r"(?i)\b(password|otp|2fa|portal\s+login|student\s+portal\s+credentials)\b"
)


def match(message: str, ctx: RuleContext) -> list[Finding]:
    if ctx.channel not in {"sms", "chat"}:
        return []
    if not _PASSWORDISH.search(message):
        return []
    return [
        Finding(
            id="channel.mismatch_hint#0",
            rule_id="channel.mismatch_hint",
            category="other",
            title="Sensitive secret request over SMS/chat channel",
            severity_hint="low",
            confidence="low",
            explanation=(
                "Requesting portal passwords or OTPs over SMS/chat is unusual for legitimate campus "
                "workflows and is treated as a mild channel-mismatch indicator."
            ),
            technique="credential_harvesting",
            weight=6,
            evidence=[
                Evidence(
                    kind="structural",
                    source="derived",
                    quote=f"channel={ctx.channel}",
                    note="Advisory heuristic based on declared channel metadata",
                )
            ],
        )
    ]
