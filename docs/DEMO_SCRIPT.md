# TrustTrail — Demo Script (≈2–3 minutes)

Use the **actual running application** (Vite frontend + Flask backend). Do not narrate fabricated results.

## Pre-demo checklist

- [ ] Backend running at `http://127.0.0.1:5000` (`cd backend && .\.venv\Scripts\python wsgi.py`)
- [ ] Frontend running at `http://127.0.0.1:5173` (`cd frontend && npm run dev`)
- [ ] Browser opens on the **landing page** (`/`); hard-refresh once
- [ ] Landing CTA reaches `/investigate`; header shows **API online**
- [ ] Demo scenarios visible (Campus newsletter, Fake account suspension, Fake scholarship fee, Fraudulent internship, Marketplace payment scam, IP-literal URL)
- [ ] Optional backup: `submission-assets/` screenshots if live UI fails

## Exact examples to use

| Order | UI scenario | Expected teaching point |
|---|---|---|
| 1 | **Campus newsletter** | Few/no indicators; calm copy; TrustTrail is not “always suspicious” |
| 2 | **Fake account suspension** | Urgency + shortener + password/OTP request + highlights |
| 3 | **IP-literal URL** | Structural URL analysis without fetching |
| Optional | **Fake scholarship fee** / **Marketplace payment scam** | Payment pressure clusters if time remains |

## Spoken flow (2–3 minutes)

### 1. Landing (≈20s)

Open `/`.

> Students get phishing that looks like financial aid, IT desks, and tuition deadlines. Opaque “risk scores” don’t teach what to look for. TrustTrail is evidence-first investigation — without storing private messages.

Click **Investigate a message**.

### 2. Workspace (≈15s)

On `/investigate`, point out:

- Message / URL modes
- Demo scenarios with short descriptions
- Privacy line: not stored; URLs never visited
- API status indicator

### 3. Benign example (≈25s)

Click **Campus newsletter** → **Investigate**.

> Mostly informational. A low score is **not** a safety guarantee—it means few heuristic indicators fired. That honesty matters.

### 4. Suspicious student message (≈45s)

**New investigation**, then **Fake account suspension** → **Investigate**.

Walk the tabbed report:

- Overview: heuristic risk score + key findings (not a probability)
- Evidence: highlighted spans in context
- Recommendations / Learn: actions and technique education

> Every finding cites evidence you can see. Suspicious indicators—not a courtroom verdict.

### 5. Suspicious URL (≈25s)

Back to investigate → **IP-literal URL** → **Investigate** → Technical tab.

> Structure only. No page fetch. No live threat intel theater.

### 6. Close (≈15s)

> Transparent scoring, educational explanations, no database, no URL fetch. Built for cybersecurity and digital privacy with a student-focused angle.

## Backup if live demo fails

Use `submission-assets/01-landing.png` through `06-mobile-landing.png` and narrate the same story from screenshots.
