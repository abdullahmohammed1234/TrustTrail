# P13 — Originality and Innovation Audit

**Baseline:** P12 `e3e1f03`  
**Positioning:** TrustTrail is an explainable, privacy-conscious student safety platform that connects scam investigation, practical response, and interactive digital-safety education — not “just another phishing detector.”

## Criterion notes (internal estimates)

| Criterion | Before | After (evidence-based) | Why |
|---|---:|---:|---|
| Creativity / originality | ~75 | ~86–88 | Evidence-to-Impact Trail + clarified Signal Comparison discrepancies |
| Problem solving | ~86 | ~88 | Trail connects findings to student consequence and safer response |
| Education theme fit | ~8.5/10 | ~9/10 | Clearer pedagogy vs detection distinction |

Aspirational 90+ on creativity is **not** claimed without broader comparative research.

## Implemented

### Evidence-to-Impact Trail
- Deterministic educational mapping from **actual** API findings only.
- Four stages: observed signal → possible technique → potential student impact → safer response.
- Cautious language; empty states when no findings / no report.
- Separate from Action Center checklist (Impact tab + Overview teaser).
- Tests: `evidenceImpactTrail.test.ts`.

### Signal Comparison strengthening
- Explicit “engine is not ground truth” framing.
- Flags pedagogical cues **not mirrored** by engine categories.
- Discrepancy notes for missed cues, distractors, engine-only findings, unsupported overlaps.
- Tests extended in `signalComparison.test.ts`.

### Narrative
- Landing journey includes Impact; product copy reframed away from generic detector language.

## Remaining weaknesses
- Trail mappings are category-level (not per-rule fine-grained).
- No external market research claiming global uniqueness.
- Visual “wow” is intentionally restrained for clarity.
