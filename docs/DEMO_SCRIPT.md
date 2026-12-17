# TrustTrail — Demo Script (≈2–3 minutes)

**Preferred final narration:** `docs/FINAL_DEMO_SCRIPT.md`  
**Recording checklist:** `docs/FINAL_DEMO_RECORDING_CHECKLIST.md`

**Mode:** Local demonstration only (not publicly deployed).  
Use the **actual running application**. Do not narrate fabricated results.

## Recording checklist

- [ ] `.\Start-Demo.ps1` then `.\Check-DemoHealth.ps1` — all PASS
- [ ] Hard-refresh http://127.0.0.1:5173/
- [ ] Screen recorder set to 1080p+, mic tested
- [ ] Close unrelated notifications / browser tabs
- [ ] Cursor highlight on (optional)
- [ ] After recording: confirm no loading spinners were left on screen
- [ ] Store video outside git or link from submission form — **do not claim a recording exists until the file is captured**

**Recording status:** Not claimed in-repo. This document is the narration + checklist only.

## Spoken flow (scholarship-first)

### 1. Problem (≈20s) — `/`

> Students face convincing campus scams — scholarships, IT lockouts, internships, marketplace payments. Opaque phishing scores don’t teach what happened or what to do. TrustTrail is an explainable, privacy-conscious student safety platform: investigate, understand impact, act, and learn — without storing private messages.

Point at the journey rail. Click **Investigate a message**.

### 2. Investigate (≈20s) — `/investigate`

Load **Fake scholarship fee** (synthetic). Say it is labelled demo content. Click **Investigate**.

### 3. Evidence (≈25s) — Overview + Evidence

> Heuristic score — weighted indicators, not a probability. Findings cite text from the live API.

Open **Evidence**. Show a highlighted quote.

### 4. Impact (≈30s) — Overview preview → Impact Trail

> On Overview, the signature Evidence-to-Impact preview: observed signal → possible tactic → potential student impact → safer response. Interpretations are educational, not confirmed attacks.

Click **Open full Impact Trail**. Walk one complete trail.

### 5. Act + Transparency (≈25s)

Open **Act**.

> Practical checklist grounded in these findings — refuse gift-card fees, verify through official aid channels. Separate from the Impact explanation.

Open **Transparency**.

> What can be checked, what was found, what cannot be verified. No live threat intel. No URL fetch. No confirmed malice.

### 6. Education (≈30s) — Academy

Open `/academy` → **Fake scholarship processing fee**. Select gift-card and guaranteed-award cues → **Compare with TrustTrail**.

> Left: pedagogical answer key. Right: live engine findings. The engine is not ground truth. Discrepancies are expected and explained. Session progress resets on reload.

### 7. Differentiation + limitations (≈20s)

> Beyond a generic phishing detector: student scenarios, evidence quotes, Impact Trail, Action Center, Academy Signal Comparison, privacy by architecture. Heuristics help students slow down — they are not a safety guarantee.

## Alternate path

Use **Fake account suspension** if scholarship findings are thin in a given build; still show Impact → Act → Academy.
