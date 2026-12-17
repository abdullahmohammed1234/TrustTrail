"""Shortener domains appearing in message text."""

from __future__ import annotations

import re

from app.detection.extract_urls import find_url_spans
from app.detection.evidence import make_text_evidence
from app.detection.types import Finding, RuleContext
from app.detection.url_rules.lookalike import SHORTENER_HOSTS


def match(message: str, ctx: RuleContext) -> list[Finding]:
    del ctx
    findings: list[Finding] = []
    idx = 0
    for start, end, url in find_url_spans(message):
        lower = url.lower()
        host_match = re.search(r"https?://([^/]+)", lower)
        host = host_match.group(1).split("@")[-1].split(":")[0] if host_match else ""
        # also handle www without scheme already normalized in extract
        if not host and lower.startswith("www."):
            host = lower.split("/")[0]
        if host.startswith("www."):
            host = host[4:]
        if host in SHORTENER_HOSTS or any(host.endswith("." + h) for h in SHORTENER_HOSTS):
            evidence = make_text_evidence(message, start, end)
            if evidence is None:
                continue
            findings.append(
                Finding(
                    id=f"suspicious_link.shortener_in_text#{idx}",
                    rule_id="suspicious_link.shortener_in_text",
                    category="suspicious_link",
                    title="URL shortener used in message",
                    severity_hint="low",
                    confidence="medium",
                    explanation=(
                        "Shortened links hide the real destination. Combined with urgency or credential "
                        "requests, this elevates risk. Prefer navigating manually to known official sites."
                    ),
                    technique="link_obfuscation",
                    weight=8,
                    evidence=[evidence],
                )
            )
            idx += 1
            if idx >= 3:
                break
    return findings
