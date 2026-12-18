# TrustTrail — Local Demo Guide

TrustTrail Academy includes **Signal Comparison** and the **Student Safety Simulator**. After selecting indicators on a challenge, the same synthetic message is sent to live `/api/investigate`. Pedagogical feedback and engine findings are shown side-by-side and are not interchangeable. Simulator teaching keys are also pedagogical — not engine ground truth.

TrustTrail is demonstrated **locally**. There is **no public deployment** for this submission.

Judge demo: `docs/FINAL_DEMO_SCRIPT.md`. Screenshots: `submission-assets/`.

## Prerequisites

- Windows with PowerShell 5.1+ (or PowerShell 7+)
- Python 3.11+ on `PATH`
- Node.js 20+ and npm on `PATH`
- One-time dependency setup (below)

## One-time setup

```powershell
# Backend
cd backend
python -m venv .venv
.\.venv\Scripts\pip install -r requirements.txt
cd ..

# Frontend
cd frontend
copy .env.example .env
npm install
cd ..
```

`Start-Demo.ps1` will **not** install packages for you. It fails with clear instructions if the venv or `node_modules` are missing.

## Start both servers

From the repository root:

```powershell
.\Start-Demo.ps1
```

Expected URLs:

| Service | URL |
|---|---|
| Frontend | http://127.0.0.1:5173 |
| Backend health | http://127.0.0.1:5000/api/health |

Press **Enter** (or Ctrl+C) in that terminal to stop both processes.

Launcher logs (separate stdout/stderr per process) are written under `demo-logs\`:
`backend.stdout.log`, `backend.stderr.log`, `frontend.stdout.log`, `frontend.stderr.log`.

If ports `5000` or `5173` are already in use, either stop those processes or skip the launcher and run `.\Check-DemoHealth.ps1` against the existing servers.

### Manual alternative

```powershell
# Terminal A
cd backend
.\.venv\Scripts\python wsgi.py

# Terminal B
cd frontend
npm run dev -- --host 127.0.0.1 --port 5173
```

## Pre-demo health check

With both servers already running:

```powershell
.\Check-DemoHealth.ps1
```

This verifies:

- `/api/health` responds
- Frontend is reachable
- `VITE_API_BASE_URL` is configured
- `/api/investigate` returns a genuine report
- Required demo scenario titles exist in `frontend/src/lib/examples.ts`

Diagnostics never print submitted message bodies.

## Demo scenarios

Load these from the investigation workspace (each calls the live Flask API):

1. Campus newsletter (benign)
2. Fake account suspension
3. Fake scholarship fee
4. Fraudulent internship
5. Marketplace payment scam
6. IP-literal URL
7. Emoji urgency (Unicode)

## TrustTrail Academy

Route: http://127.0.0.1:5173/academy

- Interactive challenges teach recognition of campus scam cues.
- After answering, the UI calls the real `/api/investigate` endpoint with the synthetic message.
- Educational feedback still appears if the API is down; engine findings show a clear error (no fake success).
- Progress (completed challenges / indicators spotted) is **in-memory only** and resets on reload.
- Student digital safety accordion covers account, scholarship, internship, marketplace, and org impersonation topics.

What is **not** validated: Academy quizzes are teaching aids — selecting the “right” indicators is not an independent accuracy benchmark for the detection engine.

## Action Center & Transparency

After any investigation, open report tabs:

- **Act** — finding-based and general next steps + Academy/safety link
- **Transparency** — engine capabilities, this result’s findings, honest limitations
- **Before you act** (Overview) — compact closeout (not a second score)

## Domains to emphasize for judges

- **Primary:** Cybersecurity & Digital Privacy
- **Additional:** Education & Learning Innovation
- **Impact:** Student digital safety / scam awareness

## Video recording checklist

Record only when ready. Do **not** claim a video exists until captured.

- [ ] Run `.\Check-DemoHealth.ps1` — all PASS
- [ ] Browser hard-refresh on http://127.0.0.1:5173/
- [ ] Show landing → Investigate CTA
- [ ] Benign: Campus newsletter → report (low/info honesty)
- [ ] Scam A: Fake account suspension → Overview + Evidence
- [ ] Scam B: Fake scholarship fee **or** IP-literal URL → Recommendations/Technical
- [ ] Mention privacy: no storage, no URL fetch, heuristic ≠ confirmed malice
- [ ] Optional: briefly open `/privacy` or `/how-it-works`
- [ ] Export/upload the recording to the competition portal

## Screenshots

P6/P7 screenshots live in `submission-assets/` (`01-landing.png` … `06-mobile-landing.png`).

## Honest submission language

Use: “runs locally for demo / evaluation.”  
Do **not** invent a public application URL.
