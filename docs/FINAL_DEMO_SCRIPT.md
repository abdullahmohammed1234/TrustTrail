# Final demo script (2–3 minutes)

**Audience:** Dev Winter of Creativity judges  
**App:** Local Vite + Flask (`.\Start-Demo.ps1`)  
**Video status:** Not claimed unless a separate recording file is attached to the submission.

## Narrative

### 0:00–0:20 — Problem

Students face convincing scholarship, internship, university-account, and marketplace scams.  
A score alone does not teach how manipulation works or what to do next.

### 0:20–0:50 — Investigation

1. Open http://127.0.0.1:5173/ → **Investigate a message**.
2. Load **Fake scholarship fee**.
3. Click **Investigate**.
4. Point to **real** findings, quotes, and severity from the running API — not mocked UI.

### 0:50–1:20 — Understanding

1. Open **Impact Trail**.
2. Show the **Manipulation Map**: observed evidence → possible technique → potential consequence → protective action.
3. Scroll to the **Evidence-to-Impact Trail** for per-signal detail.
4. Say clearly: technique and impact are **interpretations**; evidence is what the engine observed.

### 1:20–1:55 — Practice

1. Open **Academy** → **Student Safety Simulator**.
2. Enter **Fake scholarship processing fee**.
3. Choose a decision **without** revealing the answer first.
4. Show feedback: why safe/unsafe, evidence in the scenario, consequences, protective action.
5. Continue to summary (optional: one more stage if time).

### 1:55–2:20 — Education & differentiation

State the workflow: **Investigate → Understand → Practice → Protect.**  
Mention Academy Signal Comparison as pedagogy vs engine (engine is not ground truth).

### 2:20–2:40 — Honest limitations (required)

- Deterministic **heuristic** detection — not AI runtime, not a guarantee of malice or safety.
- No live browsing-time blocking (unlike browser Safe Browsing / SmartScreen).
- Local-only prototype — no cloud deployment claimed.
- **No independently validated learning gains** (P19: 0 participants).

### 2:40–3:00 — Close

Invite judges to run locally from the README and inspect `submission-assets/`.

## Do not say

- Accuracy percentages for real-world phishing.
- “Prevents scams” or “proven learning improvement.”
- Fake users, testimonials, or fabricated study results.
- That screenshots are mockups.
