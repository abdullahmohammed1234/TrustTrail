# TrustTrail — Demo Script (≈2–3 minutes)

**Mode:** Local demonstration only (not publicly deployed).  
Use the **actual running application**. Do not narrate fabricated results.

## Pre-demo checklist

- [ ] One-time setup complete (`docs/LOCAL_DEMO.md`)
- [ ] `.\Start-Demo.ps1` **or** manual Flask + Vite running
- [ ] `.\Check-DemoHealth.ps1` shows all PASS
- [ ] Browser open to http://127.0.0.1:5173/ (hard-refresh once)
- [ ] Landing CTA reaches `/investigate`; header shows **API online**
- [ ] Demo scenarios visible (including Campus newsletter, Fake account suspension, Fake scholarship fee, IP-literal URL, Emoji urgency)
- [ ] Optional backup: `submission-assets/` screenshots if live UI fails

## Exact examples to use (2–3 minutes)

| Order | UI scenario | Teaching point |
|---|---|---|
| 1 | **Campus newsletter** | Benign; few/no indicators; low score ≠ “safe forever” |
| 2 | **Fake account suspension** | Urgency + shortener + credential request + evidence highlights |
| 3 | **Fake scholarship fee** *or* **IP-literal URL** | Payment pressure *or* structural URL analysis without fetching |

## Spoken flow

### 1. Problem & why TrustTrail (≈25s) — landing `/`

> Students get phishing that looks like financial aid, IT desks, scholarships, and marketplace buyers. Opaque risk scores don’t teach what to look for, and many tools want inbox access. TrustTrail is a privacy-first investigation workbench: evidence you can see, without storing private messages.

Click **Investigate a message**.

### 2. What makes it different (≈15s) — workspace `/investigate`

Point out:

- Message / URL modes and demo scenarios
- “Not stored / URLs never visited”
- API online indicator
- Heuristic framing — indicators, not courtroom verdicts

### 3. Benign example (≈25s)

**Campus newsletter** → **Investigate**.

> Mostly informational. A low score means few heuristics fired — **not** a safety guarantee. That honesty matters.

### 4. Scam example A (≈40s)

**New investigation** → **Fake account suspension** → **Investigate**.

Walk the report:

- Overview: heuristic score + key findings (not a probability)
- Evidence: highlighted spans in context
- Recommendations: what a student should do next
- Optionally Learn: technique education

> Every finding cites evidence. Suspicious indicators — not confirmed malice.

### 5. Scam example B (≈25s)

**Fake scholarship fee** (payment pressure) **or** **IP-literal URL** → Technical tab.

> Structure and language only. No page fetch. No live threat-intel theater.

### 6. Privacy & limits (≈15s)

> No accounts, no database, no message history. Deterministic heuristics — not AI detection. A high score still means “investigate carefully,” not “proven criminal.”

### Optional add-on (≈30s) — Academy

Open `/academy`.

> TrustTrail Academy teaches students to spot the same cues before they click. Challenges are synthetic; after you answer, we run the **real** investigation API so learners see genuine findings — never fabricated scores. Progress is session-only and clears on reload.

Start **Fake university account suspension**, select a couple of indicators, submit, show Feedback + engine panel.

## Video recording

Follow the checklist in `docs/LOCAL_DEMO.md`. Do not claim a video exists until it has been recorded.

## Backup if live demo fails

Narrate from `submission-assets/01-landing.png` … `06-mobile-landing.png`.
