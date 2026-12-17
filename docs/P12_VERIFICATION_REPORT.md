# P12 — Verification & Quality Closure Report

**Date:** 2026-12-17  
**Baseline:** P11 `37dfaf7966b44a8e7dee8bab9ce718b18a13cf92` on `main` (clean tree at preflight)  
**Mode:** QA + remediation (no feature expansion; detection weights unchanged)

---

## 1. Dependency security audits

### Backend

| Item | Value |
|---|---|
| Tool | `pip-audit` **2.10.1** (isolated venv under `.tmp-pip-audit/`, not app deps) |
| Python app env | `backend/.venv` — Python 3.15.2, pip 26.2.2 |
| Manifest | `backend/requirements.txt` (pinned; no lockfile) |
| Commands | `pip-audit -r backend/requirements.txt` |
| Audit date | 2026-12-17 |

**Note:** `pip-audit --path backend/.venv` initially reported no findings while `-r requirements.txt` did (tool/path discrepancy). Declared-requirements audit was treated as authoritative. Freeze-file re-audit was interrupted; post-remediation `-r` re-run is recorded below.

#### Findings (pre-remediation)

| Package | Version | IDs | Direct? | Classification | App impact |
|---|---|---|---|---|---|
| Flask | 3.1.0 | PYSEC-2026-1377 / CVE-2025-47278; PYSEC-2026-2151 / CVE-2026-27205 | Direct | Confirmed advisory; **low relevance** (no `SECRET_KEY` / session use) | Session signing / `Vary: Cookie` — TrustTrail has no auth sessions |
| flask-cors | 5.0.1 | PYSEC-2026-1383/1384/1385 (CVE-2024-6866/6839/6844) | Direct | Confirmed advisory; **potential risk** | Single resource `r"/api/*"` with uniform origins — path-mismatch CVEs less severe but path matching still applies |
| pytest | 8.3.5 | PYSEC-2026-1845 / CVE-2025-71176 | Direct (dev/test) | Confirmed advisory; **limited applicability** | UNIX `/tmp/pytest-of-*` tmpdir; not a runtime API dependency; demo host is Windows |

#### Remediation

| Change | Result |
|---|---|
| `Flask==3.1.3` | Installed; advisory cleared |
| `flask-cors==6.0.0` | Installed; advisories cleared; single-resource CORS config retained |
| `pytest` left at `8.3.5` | Documented residual; major 8→9 bump deferred to avoid test-tool churn |

**Post-remediation `pip-audit -r requirements.txt`:** only remaining finding is **pytest 8.3.5** (PYSEC-2026-1845). Backend pytest suite re-run: **59 passed**.

### Frontend

| Item | Value |
|---|---|
| Tool | `npm audit` (npm bundled with project Node) |
| Commands | `npm audit --omit=dev`; `npm audit` (full) |
| Lockfile | `frontend/package-lock.json` |
| Result | **0 vulnerabilities** (prod and full) |

No frontend dependency remediations required.

### Secrets / env

- No committed `.env` secrets inspected in this phase beyond `.env.example` patterns.
- `.tmp-pip-audit/` gitignored.

---

## 2. Responsive visual verification

**Method:** Playwright suite `frontend/e2e/responsive-p12.spec.ts`  
**Checks:** visit route → assert `scrollWidth <= clientWidth + 1` → viewport screenshot to `docs/p12-screenshots/` (local artifacts; directory gitignored)  
**Screenshot-diff:** **not performed** (no meaningful visual baseline committed). Manual inspection of selected screenshots only.

### Route × breakpoint matrix

| Route / surface | 1440 | 1024 | 768 | 390 |
|---|---|---|---|---|
| `/` | Pass | Pass | Pass | Pass |
| `/product` | Pass | Pass | Pass | Pass |
| `/how-it-works` | Pass | Pass | Pass | Pass |
| `/privacy` | Pass | Pass | Pass | Pass |
| `/investigate` | Pass | Pass | Pass | Pass |
| `/report` (Overview) | Pass | Pass | Pass | Pass |
| `/report` Act | Pass | Pass | Pass | Pass |
| `/report` Transparency | Pass | Pass | Pass | Pass |
| `/academy` | Pass | Pass | Pass | Pass |
| Academy challenge | Pass | Pass | Pass | Pass |
| Signal Comparison | Pass | Pass | Pass | Pass |
| Safety resources | Pass | Pass | Pass | Pass |
| Mobile Menu nav | N/A (`md+`) | N/A | N/A (Menu at `<768`) | Pass |

**Result:** **36/36** responsive Playwright checks passed after fixing test assumptions (Menu at `<768`, not `<=768`; wait for Investigate enabled instead of hidden “API online” text on narrow viewports).

**Manual screenshot notes:** 390 landing CTAs/Menu usable; 390 Signal Comparison stacks; 768 Action Center readable. No confirmed horizontal overflow or unusable primary controls requiring CSS fixes.

---

## 3. Independent implementation verification

### A. Signal Comparison — **Pass** (code + tests)

- Selections required before submit; engine panel appears only after submit / restored attempt.
- `investigate({ mode: "message", message: challenge.message, channel })` uses challenge synthetic text.
- Correct/missed/distractor from educational `suspicious` flags via `buildSignalComparison`.
- Engine rows only from `report.findings`; null/error → no fabricated findings.
- Overlap labelled informational.
- Covered by Vitest + Academy/Playwright suites.

### B. Action Center — **Pass**

- Steps derived from present finding categories; finding vs general kinds labelled.
- Academy links mapped by category heuristics; fallbacks to safety guide.
- Copy avoids confirmed malice (verified in prior unit tests + UI).

### C. Detection Transparency — **Pass**

- Capabilities/limitations from `ENGINE_*` constants; findings from live report.
- Score shown as heuristic `/100`, not probability.

### D. Privacy — **Pass** (code inspection; limited runtime)

| Check | Method | Result |
|---|---|---|
| `localStorage` / `sessionStorage` writes | ripgrep | None (docs mentions only) |
| Cookies | ripgrep / no Flask session | No app cookie/session usage |
| Message logging | `logging_utils` + routes | Structured events without bodies |
| URL fetch | detection uses `urllib.parse` only | No outbound fetch of submitted URLs |
| Unsafe HTML | ripgrep | No `dangerouslySetInnerHTML` |
| Third-party network | client.ts | Only configured API origin |

Runtime DevTools third-party network enumeration across all pages: **not exhaustively instrumented** in this phase beyond Playwright API traffic to local Flask.

### E. API / errors — **Pass**

- Investigate timeout 20s (`AbortController`).
- Offline/unreachable surfaced in workspace/Academy.
- Validation errors via API details; no fake success paths in client validation.

---

## 4. Accessibility

| Check | Tool / scope | Result |
|---|---|---|
| Automated axe/pa11y | Not installed | **Not run** |
| Skip link + Tab focus | Playwright `e2e/a11y-p12.spec.ts` | Pass |
| Academy checkbox keyboard | Playwright | Pass |
| Report tabs focus/activation | Playwright | Pass |
| Form empty submit `role=alert` | Playwright | Pass |
| `focus-visible`, reduced-motion, skip-link CSS | code review `index.css` | Present |
| Contrast measurement | No automated contrast tool | **Not measured** |

**4/4** a11y Playwright smokes passed. **Not a WCAG certification.**

---

## 5. Regression (final)

| Suite | Result |
|---|---|
| Backend pytest | **59 passed** (post Flask/cors upgrade) |
| Frontend Vitest | **39 passed** (7 files) |
| Playwright | **47 passed** (smoke 7 + responsive 36 + a11y 4) |
| `npm run build` | **OK** |

---

## 6. Remaining limitations

1. **pytest 8.3.5** advisory remains (UNIX tmpdir; test-only).
2. No axe/pa11y / contrast instrumentation.
3. Screenshots are regenerate-able artifacts, not committed binary baselines; no screenshot-diff CI.
4. `pip-audit --path` discrepancy vs `-r` noted; `-r` used for remediation decisions.
5. Full cross-origin runtime privacy network capture not performed outside local API calls observed by Playwright.
