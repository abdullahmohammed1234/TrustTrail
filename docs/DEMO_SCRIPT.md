# TrustTrail — Demo Script (≈2–3 minutes)

**Mode:** Local demonstration only (not publicly deployed).  
Use the **actual running application**. Do not narrate fabricated results.

## Pre-demo checklist

- [ ] `.\Start-Demo.ps1` or manual Flask + Vite running
- [ ] `.\Check-DemoHealth.ps1` shows all PASS
- [ ] Browser at http://127.0.0.1:5173/ (hard-refresh)
- [ ] API online on `/investigate`
- [ ] Backup screenshots in `submission-assets/` if needed

## Spoken flow (P13+ sequence)

### 1. Problem (≈20s) — landing `/`

> Students get phishing that looks like financial aid, IT desks, scholarships, and marketplace buyers. Opaque risk scores don’t teach what to do next. TrustTrail is an explainable, privacy-conscious student safety platform — investigation, impact reasoning, practical response, and interactive learning — without storing private messages.

Point at **Investigate → Understand → Impact → Act & Learn**. Click **Investigate a message**.

### 2. Investigate (≈15s) — `/investigate`

Load **Fake account suspension** (synthetic). Note demo labelling. Click **Investigate**.

### 3. Evidence (≈25s) — Overview + Evidence

> Heuristic score is weighted indicators — not a probability. Urgency, credential asks, shorteners — quotes come from the API.

Open **Evidence** briefly.

### 4. Evidence-to-Impact Trail (≈30s)

Open **Impact**.

> For each observed finding: what was seen, a possible manipulation technique, a potential student consequence, and a safer response. Interpretations are educational — not confirmed attacks. This is separate from the Act checklist.

### 5. Act + Transparency (≈25s)

Open **Act**, then **Transparency**.

> Finding-based next steps, then what the engine can check / found / cannot verify — no live threat intel, no URL fetch, no confirmed malice.

### 6. Signal Comparison (≈35s)

Open `/academy` → first challenge. Select indicators → **Compare with TrustTrail**.

> Left: pedagogical answer key. Right: live API findings. Overlap is informational. The engine is not ground truth for the quiz. Discrepancies are expected and explained.

### 7. Close (≈15s)

> No accounts, no database, no message history. Local demo. Heuristics help students slow down — they don’t replace official verification.

## Alternate short path

Benign **Campus newsletter** first (honesty about low scores), then suspicious scenario as above.

## Video

Do not claim a recording exists until captured. Checklist: `docs/LOCAL_DEMO.md`.
