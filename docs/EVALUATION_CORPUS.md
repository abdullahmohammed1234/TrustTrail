# TrustTrail — Illustrative Evaluation Corpus

**Status:** Internal / illustrative only  
**Corpus file:** `backend/evaluation/corpus.json`  
**Runner:** `backend/tests/evaluation/test_evaluation_corpus.py`  
**Version:** `2026-12-17.1` (P20 expansion)

## Purpose

Provide a documented synthetic set of student-oriented messages and URL structures so contributors can see how the **frozen** detection engine behaves on representative benign and suspicious inputs.

This is **not**:

- an independent security benchmark
- a claim of real-world detection accuracy or scam prevalence
- permission to retune weights or thresholds to improve reported metrics

## Methodology

1. Load cases from `corpus.json`.
2. Run each case through `app.detection.engine.investigate` unchanged.
3. Map the result to a binary prediction:
   - **Suspicious** if `severity ∈ {medium, high, critical}` **or** `risk_score >= 35`
   - Otherwise **benign** (non-alert) for this illustration
4. Compare to the case `expected` label (`benign` | `suspicious`).
5. Compute TP / FP / TN / FN, plus precision and recall when denominators are non-zero.

Soft regression guards **scale with corpus size** (see test file). They catch catastrophic collapse, not accuracy SLAs.

## Corpus composition (~35 cases)

Themes include:

- Benign university communications
- Ambiguous legitimate messages (deadlines, IT maintenance, library dues)
- False-positive-prone payment mentions (dining dollars, roommate Venmo)
- University impersonation / credential requests
- Scholarships and advance fees
- Employment / internships
- Marketplace / off-platform payments
- Student org impersonation
- Urgency / emoji / obfuscation pressure
- Suspicious URL structures (IP-literal, shortener)
- Single-signal payment or credential asks (documented under-alert risk)

## Interpreting results

```bash
cd backend
.\.venv\Scripts\python -m pytest tests/evaluation/test_evaluation_corpus.py -s
```

### Latest recorded run (frozen engine, 2026-12-17)

| Metric | Value |
|---|---|
| Cases | 35 |
| TP / FP / TN / FN | 17 / 0 / 14 / 4 |
| Precision | 1.000 |
| Recall | 0.810 |

URL-only cases and thin single-signal payment/credential messages are intentional under-alert illustrations and must not be “fixed” by retuning detection.

Printed metrics reflect **this corpus only**.

## Honesty constraints

- Do not describe this corpus as representative of real-world scam prevalence.
- Do not claim production detector accuracy from these numbers.
- Document false negatives rather than changing scoring to erase them.
