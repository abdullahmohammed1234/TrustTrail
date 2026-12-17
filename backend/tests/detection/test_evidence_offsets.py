from app.detection.evidence import is_valid_text_span, sanitize_finding
from app.detection.types import Evidence, Finding


def test_valid_span():
    msg = "reply with your password now"
    start = msg.index("password")
    end = start + len("password")
    assert is_valid_text_span(msg, start, end, "password")


def test_out_of_range_omitted():
    msg = "hello"
    finding = Finding(
        id="x#0",
        rule_id="x",
        category="urgency",
        title="t",
        severity_hint="low",
        confidence="low",
        explanation="e",
        technique="urgency_bait",
        weight=1,
        evidence=[
            Evidence(
                kind="text_span",
                source="message",
                start=0,
                end=99,
                quote="nope",
            )
        ],
    )
    assert sanitize_finding(finding, msg) is None


def test_inverted_span_omitted():
    msg = "abcdef"
    finding = Finding(
        id="x#0",
        rule_id="x",
        category="urgency",
        title="t",
        severity_hint="low",
        confidence="low",
        explanation="e",
        technique="urgency_bait",
        weight=1,
        evidence=[
            Evidence(kind="text_span", source="message", start=4, end=2, quote="xx")
        ],
    )
    assert sanitize_finding(finding, msg) is None


def test_quote_mismatch_omitted():
    msg = "abcdef"
    finding = Finding(
        id="x#0",
        rule_id="x",
        category="urgency",
        title="t",
        severity_hint="low",
        confidence="low",
        explanation="e",
        technique="urgency_bait",
        weight=1,
        evidence=[
            Evidence(kind="text_span", source="message", start=0, end=3, quote="zzz")
        ],
    )
    assert sanitize_finding(finding, msg) is None
