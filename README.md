# TrustTrail

**Explainable scam investigation for students — evidence first, certainty never assumed.**

TrustTrail helps students investigate suspicious messages and URLs using transparent, deterministic heuristics. Every finding cites observable evidence. The product distinguishes **suspicious indicators** from **confirmed malicious activity**.

---

## The problem

Students are frequent targets of phishing and social-engineering campaigns: fake financial-aid portals, tuition “exceptions,” scholarship bait, IT help-desk impersonation, and gift-card payment traps. Many existing tools either:

- return opaque scores with little explanation, or
- assume security expertise the user does not have, or
- require inbox access, browser extensions, or paid threat feeds.

Students need a **privacy-preserving, educational investigation workspace** that shows *why* something looks suspicious—without claiming absolute certainty.

## Who it is for

- University and college students checking a message or link before clicking or paying
- Student organizers triaging peer reports
- Hackathon judges evaluating engineering credibility and privacy posture

## How TrustTrail works

1. Choose **message** or **URL** investigation mode.
2. Paste the suspicious content (optional channel: SMS, email, chat, other).
3. TrustTrail analyzes text and URL **structure only** — it does **not** visit submitted URLs.
4. The API returns severity, a transparent heuristic risk score, evidence-backed findings, highlights, recommendations, and short educational technique notes.
5. Submitted content is analyzed in memory and **not stored**.

```text
┌──────────────────────┐     HTTPS JSON      ┌──────────────────────────┐
│  React + Vite UI     │ ──────────────────► │  Flask REST API          │
│  Cloudflare Pages*   │ ◄────────────────── │  Deterministic detection │
└──────────────────────┘   investigation     │  (no DB, no URL fetch)   │
                                             └──────────────────────────┘
* Planned for public deploy (P5). Local demo uses Vite + Flask.
```

## Core capabilities

- Message and URL investigation modes
- Evidence-backed findings with explanations
- Suspicious text highlighting (Unicode code-point–safe)
- URL structural analysis (scheme, host, lookalike heuristics, flags)
- Transparent weighted risk score with contribution breakdown
- Practical safety recommendations
- Educational technique cards
- Example scenarios for demos and learning
- Privacy-first design: no accounts, no database, no message history

## Architecture overview

| Layer | Responsibility |
|---|---|
| `frontend/` | React investigation UI, typed API client, code-point→UTF-16 highlighting |
| `backend/` | Flask `/api/health` + `/api/investigate`, validation, rate limiting |
| `backend/app/detection/` | Modular rules, URL analyzer, scoring, recommendations |
| `samples/` | Synthetic demo fixtures |
| `docs/` | Product, API, detection, security, demo, and submission docs |

Detection rules are pure functions. Findings require evidence. Invalid highlight spans are omitted—not clamped.

## Technology stack

**Frontend:** React, TypeScript, Vite, Tailwind CSS, Vitest, Testing Library  
**Backend:** Python, Flask, flask-cors, Pytest  
**Optional E2E:** Playwright (smoke)  
**Planned hosting:** Cloudflare Pages (frontend) + a public Python host (backend)

No authentication, database, AI/LLM detector, or live threat-intelligence API.

## Honest limitations

- Scores are **heuristic**, not probabilities and not malware verdicts.
- There is **no live threat-intelligence** or blocklist lookup.
- TrustTrail **does not fetch or detonate** submitted URLs.
- Lookalike-domain detection is **best-effort** against a small static brand list.
- Rate limiting is **process-local** (approximate under multiple workers). Prefer one worker for demos.
- A low score does **not** mean content is safe.

## Local installation

### Prerequisites

- Python 3.11+ recommended
- Node.js 20+ recommended

### Backend

```bash
cd backend
python -m venv .venv

# Windows
.\.venv\Scripts\pip install -r requirements.txt
.\.venv\Scripts\python wsgi.py

# macOS / Linux
source .venv/bin/activate
pip install -r requirements.txt
python wsgi.py
```

API: `http://127.0.0.1:5000`

### Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

UI: `http://127.0.0.1:5173`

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

See `docs/DEPLOYMENT_NOTES.md`.

## API overview

| Method | Path | Purpose |
|---|---|---|
| `GET` | `/api/health` | Liveness / version |
| `POST` | `/api/investigate` | Stateless investigation |

Request (message mode):

```json
{
  "mode": "message",
  "message": "…",
  "channel": "sms"
}
```

Response includes `severity`, `riskScore`, `breakdown`, `findings`, `highlights`, `urls`, `recommendations`, `techniques`, and a fixed educational disclaimer. Highlight offsets use `highlightEncoding: "unicode-codepoint"`.

Full contract: `docs/API_CONTRACT.md`.

## Privacy and security approach

- No user accounts, no database, no investigation history
- Submissions are not written to disk by application code
- Message bodies must not appear in logs, exception traces, or monitoring payloads
- Submitted URLs are never fetched
- Production CORS rejects empty lists and wildcard `*`
- Frontend does not persist submissions in `localStorage` / `sessionStorage`
- React renders user text safely (no `dangerouslySetInnerHTML`)

Details: `docs/P3_SECURITY_REVIEW.md`.

## Testing

```bash
# Backend
cd backend
.\.venv\Scripts\python -m pytest   # Windows
# python -m pytest                 # macOS / Linux

# Frontend unit tests
cd frontend
npm test
npm run build

# Optional Playwright smoke (requires browsers installed)
cd frontend
npx playwright install chromium
npm run test:e2e
```

## Deployment notes

Public deployment is planned for phase P5. Until then, run locally for demos. When deploying:

1. Set production `CORS_ORIGINS` to the exact frontend origin(s).
2. Set `VITE_API_BASE_URL` at frontend build time.
3. Prefer a single Gunicorn worker if relying on in-memory rate limits.
4. Warm `/api/health` before live demos.

## Documentation map

| Doc | Contents |
|---|---|
| `docs/PRODUCT_REQUIREMENTS.md` | Product scope and acceptance |
| `docs/SYSTEM_ARCHITECTURE.md` | System design |
| `docs/DETECTION_ENGINE.md` | Rules and scoring |
| `docs/API_CONTRACT.md` | Wire schemas |
| `docs/DEMO_SCRIPT.md` | Live demo script + checklist |
| `docs/HACKATHON_SUBMISSION.md` | Draft submission copy |
| `docs/DEPLOYMENT_NOTES.md` | Env and hosting limits |
| `submission-assets/` | Screenshots for evaluation |

## Future improvements

- Public production deploy with monitored health checks
- Shared rate limiting for multi-worker hosts
- Broader rule packs and improved lookalike heuristics
- Optional Playwright CI job
- Redacted shareable report export

## License / authorship

Original solo hackathon project for Dev Winter of Creativity (Cybersecurity & Digital Privacy Excellence target category). Built with common open-source frameworks listed above—not from a commercial scam-detection product template.
