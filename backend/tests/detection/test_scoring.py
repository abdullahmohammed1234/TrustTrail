from app.detection.scoring import score_findings, severity_for_score
from app.detection.types import Evidence, Finding


def _finding(fid: str, category: str, weight: float) -> Finding:
    return Finding(
        id=fid,
        rule_id=fid.split("#")[0],
        category=category,  # type: ignore[arg-type]
        title="t",
        severity_hint="medium",
        confidence="medium",
        explanation="e",
        technique="urgency_bait",
        weight=weight,
        evidence=[Evidence(kind="structural", source="derived", quote="x")],
    )


def test_severity_bands():
    assert severity_for_score(0) == "info"
    assert severity_for_score(20) == "low"
    assert severity_for_score(40) == "medium"
    assert severity_for_score(70) == "high"
    assert severity_for_score(90) == "critical"


def test_category_cap_urgency():
    findings = [
        _finding("urgency.act_now#0", "urgency", 12),
        _finding("urgency.act_now#1", "urgency", 12),
        _finding("urgency.account_closure#0", "urgency", 14),
        _finding("urgency.extra#0", "urgency", 14),
    ]
    score, _sev, breakdown = score_findings(findings)
    urgency_points = sum(
        c.points for c in breakdown.contributions if c.rule_id.startswith("urgency.")
    )
    assert urgency_points <= 40
    assert score <= 100
    assert any("category:urgency" in c for c in breakdown.caps_applied)


def test_synergy_once():
    findings = [
        _finding("credential_harvest.login_request#0", "credential_harvest", 22),
        _finding("payment_pressure.gift_card#0", "payment_pressure", 24),
    ]
    score, sev, breakdown = score_findings(findings)
    synergy = [c for c in breakdown.contributions if c.rule_id == "synergy.credential_payment"]
    assert len(synergy) == 1
    assert synergy[0].points == 8
    assert score == 22 + 24 + 8
    assert sev in {"high", "critical", "medium"}
