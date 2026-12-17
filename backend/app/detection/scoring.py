"""Transparent weighted risk scoring."""

from __future__ import annotations

from app.detection.types import Finding, RiskBreakdown, ScoreContribution, Severity

CATEGORY_CAPS: dict[str, float] = {
    "urgency": 40.0,
    "suspicious_link": 45.0,
}

SYNERGY_BONUS = 8.0


def severity_for_score(score: int) -> Severity:
    if score <= 14:
        return "info"
    if score <= 34:
        return "low"
    if score <= 59:
        return "medium"
    if score <= 84:
        return "high"
    return "critical"


def score_findings(findings: list[Finding]) -> tuple[int, Severity, RiskBreakdown]:
    # Deduplicate by finding id
    unique: dict[str, Finding] = {}
    for finding in findings:
        unique[finding.id] = finding
    ordered = list(unique.values())

    category_points: dict[str, float] = {}
    contributions: list[ScoreContribution] = []
    caps_applied: list[str] = []

    for finding in ordered:
        points = float(finding.weight)
        prev = category_points.get(finding.category, 0.0)
        cap = CATEGORY_CAPS.get(finding.category)
        if cap is not None:
            allowed = max(0.0, cap - prev)
            if points > allowed:
                if allowed <= 0:
                    points = 0.0
                else:
                    points = allowed
                cap_label = f"category:{finding.category}<={int(cap)}"
                if cap_label not in caps_applied:
                    caps_applied.append(cap_label)
        category_points[finding.category] = prev + points
        if points > 0:
            contributions.append(
                ScoreContribution(
                    finding_id=finding.id,
                    rule_id=finding.rule_id,
                    points=points,
                )
            )

    raw = sum(c.points for c in contributions)

    categories_present = {f.category for f in ordered}
    if "credential_harvest" in categories_present and "payment_pressure" in categories_present:
        raw += SYNERGY_BONUS
        contributions.append(
            ScoreContribution(
                finding_id="synergy.credential_payment",
                rule_id="synergy.credential_payment",
                points=SYNERGY_BONUS,
            )
        )
        caps_applied.append("synergy:credential+payment=+8")

    final = int(min(round(raw), 100))
    severity = severity_for_score(final)
    breakdown = RiskBreakdown(
        base=0,
        contributions=contributions,
        caps_applied=caps_applied,
        final_score=final,
    )
    return final, severity, breakdown


def build_summary(severity: Severity, findings: list[Finding]) -> str:
    if not findings:
        return (
            "No strong suspicious indicators were detected in the submitted content. "
            "Remain cautious with unexpected requests and verify through official channels when unsure."
        )

    categories = sorted({f.category.replace("_", " ") for f in findings})
    joined = ", ".join(categories[:4])
    if severity in {"info", "low"}:
        return (
            f"Limited indicators were observed ({joined}). "
            "These signals alone do not confirm malicious activity; stay cautious and verify unexpected requests."
        )
    if severity == "medium":
        return (
            f"Multiple indicators consistent with {joined} were detected. "
            "Treat this as elevated risk until verified through official channels."
        )
    if severity == "high":
        return (
            f"Multiple indicators consistent with {joined} were detected. "
            "Treat this message as high risk until verified through official channels."
        )
    return (
        f"A severe combination of indicators ({joined}) was detected. "
        "Do not click links, send credentials, or make unusual payments until independently verified."
    )
