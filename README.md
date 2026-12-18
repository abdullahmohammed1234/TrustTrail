# TrustTrail

**Don't just detect suspicious messages. Understand the threat.**

TrustTrail is a **student-focused cybersecurity investigation and education platform** that helps students analyze suspicious messages, understand manipulation techniques and potential consequences, and practice safer decisions through realistic interactive scenarios — without storing private messages, fetching submitted URLs, or claiming confirmed malice.

**Who it helps:** university and college students (and peer mentors who triage suspicious messages with them).  
**Problem:** scholarship, employment, campus-account, and marketplace scams that look convincing and demand fast action.  
**Distinctive approach:** **Investigate → Understand → Practice → Protect** — evidence-backed findings, human-impact explanation (Impact Trail + Manipulation Map), and branching Safety Simulator practice. Runtime detection is **deterministic heuristics**, not an AI/LLM model.

**Primary category:** Cybersecurity & Digital Privacy · **Secondary:** Education & Learning Innovation

### Why it is different (30 seconds)

| Conventional phishing widget | TrustTrail |
|---|---|
| Opaque score | Evidence quotes from a deterministic API |
| Stop at “suspicious” | **Evidence-to-Impact:** signal → possible tactic → potential student harm → safer response |
| No practice loop | Academy **Signal Comparison** + **Student Safety Simulator** (pedagogy ≠ engine ground truth) |
| Findings without human stakes | **Manipulation Map** groups evidence → tactic → consequence → action |
| Often retains or fetches data | No accounts, no DB, no message history, no URL fetch |

**Intended impact:** help students slow down and verify independently. **Demonstrated:** working local product, synthetic scenarios, Simulator + Academy, screenshots from the live app. **Not demonstrated:** measured learning gains (P19: 0 participants), prevented-scam statistics, or real-world accuracy benchmarks.

---

## Product experience

| Route | Purpose |
|---|---|
| `/` | Landing — problem, journey, CTAs |
| `/investigate` | Investigation workspace |
| `/report` | Evidence, **Impact Trail**, Act, Transparency, Learn |
| `/academy` | Spot-the-Scam + Signal Comparison (session-only) |
| `/academy/simulator` | Student Safety Simulator (branching decisions, session-only) |
| `/product` `/how-it-works` `/privacy` `/about` | Product, methodology, privacy, limits |

Results stay in React memory only. Refresh clears them by design.

## The problem

Students are frequent targets of phishing and social-engineering: fake financial-aid portals, account-suspension SMS, scholarship bait, fraudulent internships, and marketplace payment traps. Many tools give opaque scores, assume security expertise, or require invasive inbox access.

## How TrustTrail works

1. Choose **message** or **URL** mode; paste content or load a synthetic student demo.
2. Analyze **text/URL structure only** — submitted URLs are **never** visited.
3. Review evidence, the **Evidence-to-Impact Trail**, Action Center steps, and Transparency limits.
4. Practice in Academy or the Student Safety Simulator; compare pedagogical answers with the live engine (engine is not ground truth).
5. Content is analyzed in memory and **not stored**.

```text
┌──────────────────────┐     HTTPS JSON      ┌──────────────────────────┐
│  React + Vite UI     │ ──────────────────► │  Flask REST API          │
│  SPA (+ _redirects)  │ ◄────────────────── │  Deterministic detection │
└──────────────────────┘   investigation     │  (no DB, no URL fetch)   │
                                             └──────────────────────────┘
Local demo only: Vite (:5173) + Flask (:5000). Not publicly deployed.
```

## Core capabilities

- Message and URL investigation modes
- Evidence-backed findings with explanations
- Suspicious text highlighting (Unicode code-point–safe)
- URL structural analysis (scheme, host, lookalike heuristics, flags)
- Transparent weighted risk score with contribution breakdown
- Practical safety recommendations and educational technique cards
- Curated student demo scenarios (always executed against the live API)
- **Evidence-to-Impact Trail:** observed signal → possible technique → potential student impact → safer response
- Action Center: contextual next steps from actual findings
- Detection Transparency Center: checked / found / cannot verify
- TrustTrail Academy: Spot-the-Scam challenges with **Signal Comparison** (pedagogy vs live engine; engine is not ground truth) + session learning recap + student digital safety guide (session-only progress)
- **Student Safety Simulator:** branching student scenarios with constructive feedback (session-only; optional live investigate afterward)
- **Manipulation Map:** relationship view derived from the Evidence-to-Impact Trail (observed vs interpretation labeled)
- Privacy-first design: no accounts, no database, no message history

## Architecture overview

| Layer | Responsibility |
|---|---|
| `frontend/` | React SPA, marketing pages, workspace/report, typed API client |
| `backend/` | Flask `/api/health` + `/api/investigate`, validation, rate limiting |
| `backend/app/detection/` | Modular rules, URL analyzer, scoring, recommendations |
| `backend/evaluation/` | Illustrative synthetic corpus (not a security benchmark) |
| `samples/` | Synthetic demo fixtures |
| `docs/` | Product, API, detection, security, demo, and submission docs |

Detection rules are pure functions. Findings require evidence. Invalid highlight spans are omitted—not clamped.

## Technology stack

**Frontend:** React, TypeScript, Vite, Tailwind CSS, React Router, Vitest, Testing Library  
**Backend:** Python, Flask, flask-cors, Pytest  
**Optional E2E:** Playwright (smoke)

No authentication, database, AI/LLM detector, or live threat-intelligence API.

## Prerequisites

- Python 3.11+ recommended
- Node.js 20+ and npm recommended
- Windows PowerShell for the helper scripts (manual startup works cross-platform)

## One-time setup

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\pip install -r requirements.txt
cd ..\frontend
copy .env.example .env
npm install
cd ..
```

## Start demo (Windows)

```powershell
.\Start-Demo.ps1
.\Check-DemoHealth.ps1
```

- UI: http://127.0.0.1:5173  
- API health: http://127.0.0.1:5000/api/health  

## Manual startup

```bash
# Backend
cd backend
python -m venv .venv
# Windows: .\.venv\Scripts\pip install -r requirements.txt && .\.venv\Scripts\python wsgi.py
# macOS/Linux: source .venv/bin/activate && pip install -r requirements.txt && python wsgi.py

# Frontend (separate terminal)
cd frontend
cp .env.example .env   # or: copy .env.example .env
npm install
npm run dev -- --host 127.0.0.1 --port 5173
```

## Environment configuration

**Frontend** (`frontend/.env.example`)

| Variable | Meaning |
|---|---|
| `VITE_API_BASE_URL` | Flask origin, no trailing slash (default `http://127.0.0.1:5000`) |

**Backend** (`backend/.env.example`)

| Variable | Meaning |
|---|---|
| `TRUSTTRAIL_ENV` / `FLASK_ENV` | `development` \| `production` \| `test` |
| `CORS_ORIGINS` | Comma-separated allowed frontend origins (required in production) |
| `RATE_LIMIT_PER_MINUTE` | Investigate budget per client key |
| `RATE_LIMIT_ENABLED` | Toggle limiter |
| `TRUST_PROXY_HEADERS` | Use `X-Forwarded-For` only behind a trusted proxy |
| `MAX_MESSAGE_CHARS` / `MAX_URL_CHARS` / `MAX_CONTENT_LENGTH` | Input limits |

## API overview

| Method | Path | Purpose |
|---|---|---|
| `GET` | `/api/health` | Liveness / version |
| `POST` | `/api/investigate` | Stateless investigation |

## Privacy and security approach

- No user accounts, no database, no investigation history
- Submissions are not written to disk by application code
- Message bodies must not appear in logs, exception traces, or monitoring payloads
- Submitted URLs are never fetched
- Production CORS rejects empty lists and wildcard `*`
- Frontend does not persist submissions in `localStorage` / `sessionStorage`

## TrustTrail Signal Comparison

Academy challenges ask learners to spot indicators **before** results. Submit runs the real investigation API on the same synthetic message, then compares:

- **What you noticed** — pedagogical correct / missed / distractor classifications
- **What TrustTrail detected** — actual API findings, evidence, and heuristic score

Overlap is informational only. The engine is **not** ground truth for the quiz. API failure keeps educational feedback and does **not** invent engine results.

## Evidence-to-Impact Trail & Manipulation Map

Report **Impact** tab maps each returned finding to an educational trail: observed signal → possible manipulation → potential student impact → safer response. The **Manipulation Map** groups related findings into relationship clusters. Interpretations are cautious and separate from the Action Center checklist.

## AI assistance disclosure

Development used **Cursor Agent** (and related AI coding assistance where applicable). The **runtime detection engine is deterministic and does not use an AI/LLM**. Not all source was independently handwritten.

## Testing

Latest local verification (P21): **59** pytest · **53** Vitest · **54** Playwright · production build OK · npm audit (`--omit=dev`) 0 · oxlint warnings only.  
Illustrative corpus (35 cases): TP/FP/TN/FN = **17/0/14/4** (synthetic only).  
`pip-audit`: residual **pytest 8.3.5** advisory only (documented; not retuned for cosmetics).

```bash
# Backend
cd backend
.\.venv\Scripts\python -m pytest

# Illustrative evaluation corpus (prints TP/FP/TN/FN; not a benchmark claim)
.\.venv\Scripts\python -m pytest tests/evaluation/test_evaluation_corpus.py -s

# Frontend
cd frontend
npm test
npm run build
npm run test:e2e
```

## License / authorship

Original solo hackathon project for Dev Winter of Creativity (Cybersecurity & Digital Privacy Excellence target category). Built with common open-source frameworks listed above—not from a commercial scam-detection product template.
