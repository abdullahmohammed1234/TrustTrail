# TrustTrail — Demo Script (≈2–3 minutes)

**Mode:** Local demonstration only (not publicly deployed).  
Use the **actual running application**. Do not narrate fabricated results.

## Pre-demo checklist

- [ ] `.\Start-Demo.ps1` or manual Flask + Vite running
- [ ] `.\Check-DemoHealth.ps1` shows all PASS
- [ ] Browser at http://127.0.0.1:5173/ (hard-refresh)
- [ ] API online on `/investigate`
- [ ] Backup screenshots in `submission-assets/` if needed

## Spoken flow (recommended P10 sequence)

### 1. Problem (≈20s) — landing `/`

> Students get phishing that looks like financial aid, IT desks, scholarships, and marketplace buyers. Opaque risk scores don’t teach what to do next. TrustTrail investigates with evidence, guides safer actions, and teaches recognition — without storing private messages.

Click **Investigate a message**.

### 2. Investigate (≈20s) — `/investigate`

Load **Fake account suspension** (synthetic). Point out demo labelling and privacy line. Click **Investigate**.

### 3. Findings (≈30s) — report Overview + Evidence

> Heuristic score is weighted indicators — not a probability. Here are urgency, credential asks, and a shortener. Evidence quotes come from the API spans.

Open **Evidence** briefly.

### 4. Transparency (≈15s)

Open **Transparency**.

> Here’s what the engine can check, what it found in this message, and what it cannot verify — no live threat intel, no URL fetch, no confirmed malice.

### 5. Action Center (≈25s)

Open **Act**.

> Investigate → Understand → Act. Finding-based steps: don’t share passwords, don’t follow unverified links, verify through independent official channels. Plus a related Academy challenge.

### 6. Learn (≈30s)

Click the Academy link (or open `/academy` → same challenge). Select indicators → **Check my answers**.

> Quiz answers are for teaching. Engine findings below are from the live API — related, not interchangeable. Session progress resets on reload.

### 7. Close (≈15s)

> No accounts, no database, no message history. Local demo only. Heuristics help students slow down — they don’t replace official verification.

## Alternate short path

Benign **Campus newsletter** first (honesty about low scores), then suspicious scenario as above.

## Video

Do not claim a recording exists until captured. Checklist: `docs/LOCAL_DEMO.md`.
