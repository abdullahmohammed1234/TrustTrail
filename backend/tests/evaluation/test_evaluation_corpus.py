"""Illustrative evaluation over a small synthetic corpus.

Not a security benchmark. Metrics are computed from the frozen detection engine
without adjusting weights or thresholds to improve reported numbers.
"""

from __future__ import annotations

import json
from pathlib import Path

import pytest

from app.detection.engine import investigate
from app.detection.scoring import severity_for_score

CORPUS_PATH = Path(__file__).resolve().parents[2] / "evaluation" / "corpus.json"

SEVERITY_RANK = {"info": 0, "low": 1, "medium": 2, "high": 3, "critical": 4}


def _predicted_suspicious(severity: str, risk_score: int) -> bool:
    return SEVERITY_RANK.get(severity, 0) >= SEVERITY_RANK["medium"] or risk_score >= 35


@pytest.fixture(scope="module")
def corpus():
    data = json.loads(CORPUS_PATH.read_text(encoding="utf-8"))
    assert data["cases"], "corpus must include cases"
    return data


def test_evaluation_corpus_runs_and_reports_metrics(corpus, capsys):
    tp = fp = tn = fn = 0
    rows: list[dict] = []

    for case in corpus["cases"]:
        result = investigate(
            mode=case["mode"],
            message=case.get("message"),
            url=case.get("url"),
            channel=case.get("channel"),
        )
        # Sanity: severity helper stays consistent with scored band.
        assert result.severity == severity_for_score(result.risk_score)

        predicted = _predicted_suspicious(result.severity, result.risk_score)
        expected_suspicious = case["expected"] == "suspicious"

        if expected_suspicious and predicted:
            tp += 1
            outcome = "TP"
        elif expected_suspicious and not predicted:
            fn += 1
            outcome = "FN"
        elif not expected_suspicious and not predicted:
            tn += 1
            outcome = "TN"
        else:
            fp += 1
            outcome = "FP"

        rows.append(
            {
                "id": case["id"],
                "expected": case["expected"],
                "severity": result.severity,
                "riskScore": result.risk_score,
                "findings": len(result.findings),
                "outcome": outcome,
            }
        )

    precision = tp / (tp + fp) if (tp + fp) else None
    recall = tp / (tp + fn) if (tp + fn) else None

    print("\nTrustTrail illustrative evaluation (synthetic corpus)")
    print(f"cases={len(rows)} TP={tp} FP={fp} TN={tn} FN={fn}")
    print(
        "precision="
        + (f"{precision:.3f}" if precision is not None else "n/a")
        + " recall="
        + (f"{recall:.3f}" if recall is not None else "n/a")
    )
    for row in rows:
        print(
            f"  {row['outcome']:2} {row['id']:28} "
            f"expected={row['expected']:10} "
            f"severity={row['severity']:8} score={row['riskScore']:3} "
            f"findings={row['findings']}"
        )

    # Soft regression guards scale with corpus size. They catch catastrophic
    # collapse without claiming production accuracy. Documented single-signal /
    # URL-only under-alerts may appear as FN and are expected in the expanded set.
    suspicious_n = sum(1 for c in corpus["cases"] if c["expected"] == "suspicious")
    benign_n = len(rows) - suspicious_n
    assert tp >= max(5, int(0.60 * suspicious_n)), "too few alerts on curated suspicious fixtures"
    assert tn >= max(2, int(0.70 * benign_n)), "too few non-alerts on curated benign fixtures"
    assert fn <= max(2, int(0.35 * suspicious_n) + 1), "too many false negatives for corpus size"
    assert fp <= max(1, int(0.15 * benign_n) + 1), "too many false positives for corpus size"
