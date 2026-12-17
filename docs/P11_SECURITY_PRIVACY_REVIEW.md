# P11 — Security & Privacy Review (focused)

**Date:** 2026-12-17  
**Baseline:** P10 `99a7892`  
**Scope:** Re-verify privacy/security claims after Signal Comparison and UI polish. Detection engine and scoring remain frozen.

## Checks executed

| Check | Method | Result |
|---|---|---|
| No `dangerouslySetInnerHTML` in frontend src | ripgrep | **Pass** — none found |
| No app write to `localStorage` / `sessionStorage` | ripgrep | **Pass** — only privacy/docs mentions |
| Untrusted content rendering | code review | **Pass** — React text / mono quotes; Signal Comparison uses API fields as text |
| Message bodies in logs | prior P3 tests + no new logging paths | **Pass** — Academy/Signal Comparison reuse `investigate()` client only |
| URL fetch introduced | code review | **Pass** — no new network beyond `/api/investigate` + `/api/health` |
| Secrets / committed `.env` | tree + `.env.example` only | **Pass** — no secrets in Signal Comparison |
| Frontend dependency audit | `npm audit --omit=dev` | **Pass** — 0 vulnerabilities reported |
| Backend dependency audit | `pip-audit` | **Closed in P12** — see `docs/P12_VERIFICATION_REPORT.md` (Flask→3.1.3, flask-cors→6.0.0; pytest advisory residual) |
| Backend API surface | no new endpoints | **Pass** — Signal Comparison uses existing investigate |

## Signal Comparison specific

- Pedagogical answer key is client-authored challenge data; never treated as engine output.
- Engine panel renders only when `report` is returned; API failure shows alert and does not invent findings.
- Overlap badges are informational category hints, not validation claims.
- Session attempts stay in `AcademyContext` memory (same as P8/P10).

## Confirmed issues

None introduced by P11 UI work that require backend changes.

## Remaining risks (unchanged)

- Process-local rate limiting under multiple workers.
- Clients may paste sensitive content; privacy depends on no persistence.
- Heuristic false positives/negatives; UI must retain non-certainty language.
- Dependency advisories may appear as informational / non-applicable for local demo — do not force breaking upgrades in P11.

## Honesty constraints (product copy)

Do not claim absolute privacy, zero processing, guaranteed scam detection, live threat intelligence, or confirmed maliciousness. Privacy page + Transparency Center remain authoritative.
