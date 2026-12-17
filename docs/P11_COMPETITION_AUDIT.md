# P11 — Competition Advantage Audit

Baseline: P10 commit `99a7892` on `main`. Working tree was clean at preflight; P11 changes follow.

## Visual weaknesses (prioritized)

1. **Landing under-communicated the product journey** — primary CTA existed, but Investigate→Understand→Act→Learn was not a first-screen story. *(High impact, low risk)*
2. **Inconsistent button hierarchy** — primary/secondary styles repeated ad hoc across pages. *(Medium, low risk)*
3. **Academy felt detachable** — challenges ended in generic feedback rather than a branded product interaction. *(High)*
4. **Workspace first-run guidance was thin** — mode/example/investigate path needed clearer emphasis. *(Medium)*
5. **Report action affordances competed** — multiple similar pill buttons without shared system classes. *(Low–medium)*

## Interaction / workflow weaknesses

1. Academy quiz and engine panel were sequential, not a memorable comparison.
2. Submit CTA (“Check my answers”) did not telegraph live API comparison.
3. Distractor vs missed vs correct states were easy to miss in a single feedback list.
4. Engine failure did not sit beside pedagogical feedback as a first-class comparison state.
5. Landing secondary CTA pointed at methodology, not the signature learning loop.

## Security / privacy gaps (verification-oriented)

1. Need reconfirmation that Academy Signal Comparison never fabricates engine findings on API failure.
2. Confirm no `localStorage` / `sessionStorage` introduced by new UI.
3. Confirm untrusted message/evidence text remains text-only (no HTML injection path).
4. Dependency advisories may exist — classify before upgrading.
5. Privacy/Detection Transparency copy must stay aligned with actual behavior (no absolute privacy claims).

## Student relevance opportunities

1. Soften obviously ALL-CAPS scam copy while keeping detectable cues.
2. Add “Before you respond” steps to safety topics.
3. Keep Action Center recommendations scenario-grounded (already P10; verify after scenario text edits).
4. Surface Signal Comparison from landing and Academy dashboard.
5. Tie report “Related learning” clearly to Academy Signal Comparison challenges.

## Strengths to preserve

- Frozen deterministic Flask detection engine and scoring.
- No DB / accounts / message persistence / URL fetch.
- Action Center + Detection Transparency honesty.
- Session-only Academy progress.
- Evidence-backed findings and Unicode-safe highlights.
- Existing pytest / Vitest / Playwright coverage.

## Selected P11 improvements

| Priority | Change |
|---|---|
| Signature | TrustTrail Signal Comparison on Academy challenges |
| Visual | Journey rail, shared `btn-primary` / `btn-secondary`, Academy/report polish |
| Security | Docs + audits; no backend weight changes |
| Student | Scenario tone, safety “before responding”, Signal Comparison narrative |

## Responsive inspection (live local UI)

| Width intent | Observed |
|---|---|
| Desktop (~default browser) | Landing journey rail + dual CTAs; Academy Signal Comparison copy |
| Narrow / mobile chrome | Marketing nav collapses to **Menu**; Investigate CTA retained |
| Academy / challenge / report | Exercised via Playwright smoke + Vitest; no horizontal-overflow bugs found in smoke |

Full multi-breakpoint visual QA at exact 1440/1024/768/390 pixel grids was not exhaustively screenshot-diffed in P11; smoke + live snapshot checks cover primary layouts.

**P12 closure:** Playwright `e2e/responsive-p12.spec.ts` verified all required routes at 1440/1024/768/390 with overflow asserts + screenshots. See `docs/P12_VERIFICATION_REPORT.md`.
