"""Shared helpers for text rules."""

from __future__ import annotations

import re
from typing import Iterable

from app.detection.evidence import make_text_evidence
from app.detection.types import Finding, Severity


def find_regex_spans(message: str, pattern: re.Pattern[str]) -> list[tuple[int, int, str]]:
    spans: list[tuple[int, int, str]] = []
    for match in pattern.finditer(message):
        spans.append((match.start(), match.end(), match.group(0)))
    return spans


def findings_from_pattern(
    *,
    message: str,
    pattern: re.Pattern[str],
    rule_id: str,
    category: str,
    title: str,
    severity_hint: Severity,
    confidence: str,
    explanation: str,
    technique: str,
    weight: float,
    max_hits: int = 3,
) -> list[Finding]:
    findings: list[Finding] = []
    for idx, (start, end, _quote) in enumerate(find_regex_spans(message, pattern)):
        if idx >= max_hits:
            break
        evidence = make_text_evidence(message, start, end)
        if evidence is None:
            continue
        findings.append(
            Finding(
                id=f"{rule_id}#{idx}",
                rule_id=rule_id,
                category=category,  # type: ignore[arg-type]
                title=title,
                severity_hint=severity_hint,
                confidence=confidence,  # type: ignore[arg-type]
                explanation=explanation,
                technique=technique,
                weight=weight,
                evidence=[evidence],
            )
        )
    return findings


def compile_or(phrases: Iterable[str], flags: int = re.IGNORECASE) -> re.Pattern[str]:
    escaped = [re.escape(p) for p in phrases]
    return re.compile(r"(?:" + "|".join(escaped) + r")", flags)
