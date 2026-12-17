"""Evidence span validation using Unicode code-point indices."""

from __future__ import annotations

from app.detection.types import Evidence, Finding, Highlight


MAX_QUOTE_CODEPOINTS = 200


def codepoint_len(text: str) -> int:
    """Return Unicode code-point length (Python 3 str length)."""
    return len(text)


def truncate_quote(quote: str, max_len: int = MAX_QUOTE_CODEPOINTS) -> str:
    if len(quote) <= max_len:
        return quote
    return quote[:max_len]


def is_valid_text_span(message: str, start: int | None, end: int | None, quote: str) -> bool:
    if start is None or end is None:
        return False
    if not isinstance(start, int) or not isinstance(end, int):
        return False
    length = len(message)
    if start < 0 or end < 0 or start >= end or end > length:
        return False
    slice_text = message[start:end]
    if quote == slice_text:
        return True
    # Allow quote that is a prefix of the slice when truncated for display.
    if len(quote) <= MAX_QUOTE_CODEPOINTS and slice_text.startswith(quote):
        return True
    return False


def sanitize_finding(finding: Finding, message: str | None) -> Finding | None:
    """Drop invalid text spans; omit finding if no evidence remains."""
    kept: list[Evidence] = []
    for ev in finding.evidence:
        if ev.kind == "text_span" and ev.source == "message":
            if message is None:
                continue
            quote = truncate_quote(ev.quote)
            if not is_valid_text_span(message, ev.start, ev.end, quote):
                continue
            kept.append(
                Evidence(
                    kind=ev.kind,
                    source=ev.source,
                    quote=quote,
                    start=ev.start,
                    end=ev.end,
                    url_index=ev.url_index,
                    component=ev.component,
                    note=ev.note,
                )
            )
        else:
            # Non-message spans: keep structural/url evidence without message offsets.
            kept.append(
                Evidence(
                    kind=ev.kind,
                    source=ev.source,
                    quote=truncate_quote(ev.quote),
                    start=None if ev.source != "message" else ev.start,
                    end=None if ev.source != "message" else ev.end,
                    url_index=ev.url_index,
                    component=ev.component,
                    note=ev.note,
                )
            )

    if not kept:
        return None

    return Finding(
        id=finding.id,
        rule_id=finding.rule_id,
        category=finding.category,
        title=finding.title,
        severity_hint=finding.severity_hint,
        confidence=finding.confidence,
        explanation=finding.explanation,
        technique=finding.technique,
        weight=finding.weight,
        evidence=kept,
    )


def sanitize_findings(findings: list[Finding], message: str | None) -> list[Finding]:
    out: list[Finding] = []
    for finding in findings:
        cleaned = sanitize_finding(finding, message)
        if cleaned is not None:
            out.append(cleaned)
    return out


def highlights_from_findings(findings: list[Finding]) -> list[Highlight]:
    highlights: list[Highlight] = []
    for finding in findings:
        for ev in finding.evidence:
            if (
                ev.kind == "text_span"
                and ev.source == "message"
                and ev.start is not None
                and ev.end is not None
            ):
                highlights.append(
                    Highlight(
                        start=ev.start,
                        end=ev.end,
                        finding_id=finding.id,
                        category=finding.category,
                    )
                )
    highlights.sort(key=lambda h: (h.start, h.end, h.finding_id))
    return highlights


def make_text_evidence(message: str, start: int, end: int) -> Evidence | None:
    """Build text_span evidence; return None if offsets are invalid."""
    if not is_valid_text_span(message, start, end, message[start:end] if 0 <= start < end <= len(message) else ""):
        return None
    quote = truncate_quote(message[start:end])
    return Evidence(
        kind="text_span",
        source="message",
        start=start,
        end=end,
        quote=quote,
    )
