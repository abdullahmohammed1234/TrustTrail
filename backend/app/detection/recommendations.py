"""Map finding categories to practical recommendations."""

from __future__ import annotations

from app.detection.types import Finding, Recommendation, Severity

_CATEGORY_RECS: dict[str, Recommendation] = {
    "credential_harvest": Recommendation(
        id="rec.no_credentials",
        priority=1,
        text=(
            "Do not enter passwords, OTP codes, or student portal credentials from this message; "
            "use official bookmarks instead."
        ),
    ),
    "sensitive_data_request": Recommendation(
        id="rec.no_sensitive",
        priority=1,
        text="Do not send SSN, bank account details, or ID images in response to unexpected messages.",
    ),
    "payment_pressure": Recommendation(
        id="rec.verify_payment",
        priority=2,
        text="Verify any payment instructions using an official campus phone number or portal—not reply links.",
    ),
    "suspicious_link": Recommendation(
        id="rec.no_click",
        priority=2,
        text="Do not click the link; open a browser and navigate manually to known official sites.",
    ),
    "impersonation": Recommendation(
        id="rec.official_channel",
        priority=2,
        text="Contact the alleged office using a phone number or URL published on your school's official site.",
    ),
    "too_good_to_be_true": Recommendation(
        id="rec.too_good",
        priority=3,
        text="Treat unsolicited scholarship, prize, or refund guarantees as high risk until independently confirmed.",
    ),
    "urgency": Recommendation(
        id="rec.slow_down",
        priority=3,
        text="Pause before acting on urgent deadlines delivered over SMS/chat; verify through official channels.",
    ),
    "obfuscation": Recommendation(
        id="rec.obfuscation",
        priority=4,
        text="Be wary of oddly spaced words or confusing links; they are often used to bypass filters.",
    ),
}


def build_recommendations(findings: list[Finding], severity: Severity) -> list[Recommendation]:
    by_id: dict[str, Recommendation] = {}
    for finding in findings:
        rec = _CATEGORY_RECS.get(finding.category)
        if rec:
            by_id[rec.id] = rec
    if severity in {"medium", "high", "critical"}:
        by_id["rec.preserve_report"] = Recommendation(
            id="rec.preserve_report",
            priority=5,
            text="Preserve the message and report it to campus IT or your school's fraud/security office.",
        )
    return sorted(by_id.values(), key=lambda r: (r.priority, r.id))
