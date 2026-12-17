"""Obfuscation heuristics (spaced bait words, mixed script)."""

from __future__ import annotations

import re
import unicodedata

from app.detection.evidence import make_text_evidence
from app.detection.types import Finding, RuleContext

# Require real gaps between letters so normal "password"/"otp"/"login" do not match.
_SPACED_PASSWORD = re.compile(
    r"(?i)\bp(?:\s+a)(?:\s+s)(?:\s+s)(?:\s+w)(?:\s+o)(?:\s+r)(?:\s+d)\b|"
    r"\bo\s+t\s+p\b|"
    r"\bl(?:\s+o)(?:\s+g)(?:\s+i)(?:\s+n)\b"
)


def _mixed_script_spans(message: str) -> list[tuple[int, int]]:
    """Find short runs mixing Latin letters with other letter scripts."""
    spans: list[tuple[int, int]] = []
    i = 0
    n = len(message)
    while i < n:
        if not message[i].isalpha():
            i += 1
            continue
        start = i
        scripts: set[str] = set()
        while i < n and message[i].isalpha():
            name = unicodedata.name(message[i], "")
            if "CJK" in name or "HIRAGANA" in name or "KATAKANA" in name:
                scripts.add("cjk")
            elif "CYRILLIC" in name:
                scripts.add("cyrillic")
            elif "GREEK" in name:
                scripts.add("greek")
            elif "LATIN" in name or message[i].isascii():
                scripts.add("latin")
            else:
                scripts.add("other")
            i += 1
        # Mixed Latin + another script inside one alphabetic run is suspicious.
        if "latin" in scripts and len(scripts) > 1 and (i - start) >= 3:
            spans.append((start, i))
    return spans[:3]


def match(message: str, ctx: RuleContext) -> list[Finding]:
    del ctx
    findings: list[Finding] = []
    for idx, m in enumerate(_SPACED_PASSWORD.finditer(message)):
        if idx >= 3:
            break
        evidence = make_text_evidence(message, m.start(), m.end())
        if evidence is None:
            continue
        findings.append(
            Finding(
                id=f"obfuscation.spaced_words#{idx}",
                rule_id="obfuscation.spaced_words",
                category="obfuscation",
                title="Spaced or obfuscated sensitive keywords",
                severity_hint="low",
                confidence="medium",
                explanation=(
                    "Sensitive words appear with inserted spaces, a common filter-evasion trick. "
                    "This is a suspicious formatting indicator, not proof of malice by itself."
                ),
                technique="link_obfuscation",
                weight=10,
                evidence=[evidence],
            )
        )

    for idx, (start, end) in enumerate(_mixed_script_spans(message)):
        evidence = make_text_evidence(message, start, end)
        if evidence is None:
            continue
        findings.append(
            Finding(
                id=f"obfuscation.homoglyph_hint#{idx}",
                rule_id="obfuscation.homoglyph_hint",
                category="obfuscation",
                title="Mixed-script characters in a word",
                severity_hint="low",
                confidence="low",
                explanation=(
                    "A word mixes Latin characters with another script, which can indicate lookalike "
                    "or homoglyph tricks. Review carefully; mixed-language messages can also be benign."
                ),
                technique="link_obfuscation",
                weight=8,
                evidence=[evidence],
            )
        )
    return findings
