# TrustTrail — Demo Script (≈2–3 minutes)

Use the **actual running application** (Vite frontend + Flask backend). Do not narrate fabricated results.

## Pre-demo checklist

- [ ] Backend running at `http://127.0.0.1:5000` (`cd backend && .\.venv\Scripts\python wsgi.py`)
- [ ] Frontend running at `http://127.0.0.1:5173` (`cd frontend && npm run dev`)
- [ ] Browser tab open to TrustTrail; hard-refresh once
- [ ] Header shows **API online**
- [ ] Examples visible: Campus newsletter, Fake financial-aid SMS, Gift-card + portal phish, IP-literal URL
- [ ] Optional: second terminal ready for restart if API dies
- [ ] Optional backup: `submission-assets/` screenshots if live UI fails

## Exact examples to use

| Order | UI example button | Fixture source | Expected teaching point |
|---|---|---|---|
| 1 | **Campus newsletter** | `samples/benign_newsletter.txt` | Few/no indicators; calm copy |
| 2 | **Fake financial-aid SMS** | `samples/suspicious_finaid_sms.txt` | Urgency + shortener + password request + highlights |
| 3 | **IP-literal URL** | built-in URL example | Structural URL analysis without fetching |
| Optional | **Gift-card + portal phish** | `samples/critical_giftcard_phish.txt` | High/critical combo + recommendations if time remains |

## Spoken flow (2–3 minutes)

### 1. Problem (≈20s)

> Students get phishing that looks like financial aid, IT desks, and tuition deadlines. Opaque “risk scores” don’t teach what to look for, and many tools want inbox access. TrustTrail is a privacy-first investigation workbench for students.

### 2. Interface (≈15s)

Show the TrustTrail landing form. Point out:

- Message / URL modes
- Privacy line: not stored; URLs never visited
- API status indicator

### 3. Benign example (≈25s)

Click **Campus newsletter** → **Investigate**.

> Mostly informational. A low score is **not** a safety guarantee—it means few heuristic indicators fired. That honesty matters.

### 4. Suspicious student message (≈45s)

Click **Fake financial-aid SMS** → **Investigate**.

Walk the report:

- Heuristic risk score + contribution list (not a probability)
- Highlighted evidence in context
- Findings: urgency, credential request, shortener
- Recommendations + technique cards

> Every finding cites evidence you can see. Suspicious indicators—not a courtroom verdict.

### 5. Suspicious URL (≈25s)

Switch to **URL** mode (or click **IP-literal URL**) → **Investigate**.

> Structural analysis only: IP host, non-HTTPS, and related flags. TrustTrail never opens the link.

### 6. Close (≈20s)

> Transparent scoring, educational explanations, no database, no URL fetch, no live threat-intel theater. Built for cybersecurity and digital privacy with a student-focused angle.

## Demo checklist (during talk)

- [ ] API online before starting
- [ ] Benign run completed
- [ ] Suspicious message highlights visible
- [ ] At least one recommendation shown
- [ ] URL structural panel shown
- [ ] Said “heuristic / not confirmed malicious” at least once
- [ ] Mentioned no storage / no URL visit

## Recovery if the backend is unavailable

1. Note the red **API unreachable** state honestly.
2. Restart backend:
   ```bash
   cd backend
   .\.venv\Scripts\python wsgi.py
   ```
3. Refresh the frontend; wait for **API online**.
4. Re-run **Fake financial-aid SMS**.
5. If still down: show `submission-assets/` screenshots and open `docs/API_CONTRACT.md` / a prior pytest run—do not invent live results.
6. Optional health check:
   ```bash
   curl http://127.0.0.1:5000/api/health
   ```
