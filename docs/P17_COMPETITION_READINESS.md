# P17 — Final Competition Optimization

**Baseline:** P16 `4f123611583121b9eaa02b7b8ccc8d45a0ab3e96`  
**Mode:** Competition readiness (not feature sprawl)

## Judge obstacles addressed

See `docs/P17_JUDGE_OBSTACLES.md`. Primary fixes: stale screenshots, README 30-second story, Impact prominence, scholarship-first demo script, honest “no user study / no video claimed” disclosures.

## Changes implemented

1. **Evidence-to-Impact prominence** — Overview shows a four-stage preview of the top trail + **Open full Impact Trail** (controlled tabs). Tab renamed **Impact Trail**.
2. **Judge-facing README** — UVP comparison table, intended vs demonstrated impact, judge quick start.
3. **DEMO_SCRIPT** — scholarship-first narration + recording checklist; video **not claimed**.
4. **HACKATHON_SUBMISSION** — screenshot/video clarity; no informal interviews collected.
5. **submission-assets/** — P17 recapture (10 images) via `frontend/scripts/capture-p17-screenshots.mjs`.
6. Obsolete P6 screenshot files removed (`05-report-learn.png`, old `06-mobile-landing.png`).

## User feedback

**Not collected** in P17 (no willing participants / time reserved for screenshots + verification). Documented as future evaluation only — no fabricated interviews.

## Verification

| Check | Result |
|---|---|
| pytest (backend `.venv`) | 59 passed (~90% coverage) |
| Vitest | 47 passed (9 files) |
| Playwright | 47 passed |
| Production build | OK (`tsc -b && vite build`) |
| oxlint | warnings only (pre-existing style); exit 0 |
| npm audit --omit=dev | 0 vulnerabilities |
| Secrets / `.env` | gitignored; not staged |

## Assessment (internal estimates)

| Criterion | P16 | P17 | New evidence |
|---|---:|---:|---|
| Problem solving | 89 | **89** | No new problem framing beyond presentation |
| Implementation | 90 | **90** | Focused UI + tests; engine untouched |
| Creativity | 87 | **88** | Impact preview on Overview makes signature visible immediately |
| Relevance / impact | 86 | **86** | Still no user study |
| Presentation | 88 | **92** | Fresh screenshots, README UVP, demo checklist |

Presentation increase is supported by concrete screenshot set + README/demo polish. Creativity +1 only for visibility of existing differentiator, not a new invention.
