# TrustTrail — Illustrative Evaluation Corpus

**Status:** Internal / illustrative only  
**Corpus file:** `backend/evaluation/corpus.json`  
**Runner:** `backend/tests/evaluation/test_evaluation_corpus.py`

## Purpose

Provide a small, documented synthetic set of student-oriented messages and URL structures so contributors can see how the **frozen** detection engine behaves on representative benign and suspicious inputs.

This is **not**:

- an independent security benchmark
- a claim of real-world detection accuracy
- permission to retune weights or thresholds to improve reported metrics

## Methodology

1. Load cases from `corpus.json`.
2. Run each case through `app.detection.engine.investigate` unchanged.
3. Map the result to a binary prediction:
   - **Suspicious** if `severity ∈ {medium, high, critical}` **or** `risk_score >= 35`
   - Otherwise **benign** (non-alert) for this illustration
4. Compare to the case `expected` label (`benign` | `suspicious`).
5. Compute TP / FP / TN / FN, plus precision and recall when denominators are non-zero.

## Corpus composition

Includes:

- Benign campus communications (newsletter, club reminder, office hours)
- Suspicious student scenarios (account suspension, scholarship fee, internship banking, marketplace gift cards, financial-aid SMS)
- Suspicious URL structures (IP-literal host, known shortener)

All content is synthetic. Shortener and IP examples use non-production documentation-style hosts where applicable.

## Interpreting results

Run:

```bash
cd backend
.\.venv\Scripts\python -m pytest tests/evaluation/test_evaluation_corpus.py -s
```

Printed metrics reflect **this corpus only**. Soft assertion bounds catch catastrophic regressions; they are not accuracy SLAs.

### Latest recorded run (frozen engine, 2026-12-17)

| Metric | Value |
|---|---|
| Cases | 10 |
| TP / FP / TN / FN | 5 / 0 / 3 / 2 |
| Precision | 1.000 |
| Recall | 0.714 |

The two false negatives are **URL-only** fixtures (`suspicious_url_ip`, `suspicious_url_shortener`). Each still produces findings, but single structural indicators alone land in the **info** severity band (scores 14 and 8) under the frozen weights — below this corpus’s alert threshold. That outcome is documented, not “fixed” by retuning detection.

## Honesty constraints

- Do not invent metrics in docs or submission text.
- Do not adjust detection weights solely to improve corpus scores.
- Prefer citing qualitative demos and rule transparency over percentage claims.
- TrustTrail is demonstrated locally for this competition submission — corpus metrics are not a hosted-service SLA.
