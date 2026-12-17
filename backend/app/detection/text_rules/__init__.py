"""Text detection rule packs."""

from __future__ import annotations

from app.detection.text_rules import (
    channel,
    credentials,
    impersonation,
    obfuscation,
    payment,
    shortener_text,
    too_good,
    urgency,
)
from app.detection.types import Finding, RuleContext


def run_text_rules(message: str, ctx: RuleContext) -> list[Finding]:
    findings: list[Finding] = []
    packs = [
        urgency.match,
        credentials.match,
        payment.match,
        too_good.match,
        impersonation.match,
        obfuscation.match,
        shortener_text.match,
        channel.match,
    ]
    for match_fn in packs:
        findings.extend(match_fn(message, ctx))
    return findings
