# TrustTrail — Hackathon Submission Draft

**Event:** Dev Winter of Creativity  
**Primary category:** Cybersecurity & Digital Privacy  
**Secondary theme:** Education & Learning Innovation  
**Status:** Draft for GitHub repository review (not submitted by this document alone)

---

## Project title

TrustTrail

## Short tagline

Don't just detect suspicious messages. Understand the threat.

## One-line positioning

A student-focused cybersecurity investigation and education platform that helps students analyze suspicious messages, understand manipulation and consequences, and practice safer decisions.

## Problem

Students regularly receive suspicious digital communications: phishing SMS, fake scholarship portals, tuition-payment scams, fraudulent internships, and marketplace social engineering. Existing tools often give opaque scores, require invasive inbox integrations, or assume security expertise students do not have — and detection alone may not teach how to respond.

## Target audience

University and college students, plus peer mentors who help classmates triage suspicious messages.

## Solution

**Investigate → Understand → Practice → Protect**

1. **Workspace** (`/investigate`) — paste a message or URL, or load a curated student demo scenario.
2. **Report** (`/report`) — evidence, **Manipulation Map**, **Evidence-to-Impact Trail**, Action Center, Transparency, Learn.
3. **Academy** (`/academy`) — Spot-the-Scam + **Signal Comparison** (pedagogy vs live API; engine is not ground truth).
4. **Student Safety Simulator** (`/academy/simulator`) — branching decisions with constructive feedback (session-only).

Analysis is deterministic and evidence-backed. Results and learning progress are held in memory only for the session.

## Originality (honest)

Relative to a conventional phishing score widget, TrustTrail adds:
- Student-specific synthetic scenarios
- Explainable evidence with quotes
- Evidence-to-Impact Trail + Manipulation Map (signal → technique → possible consequence → safer response)
- Practical Action Center steps grounded in findings
- Interactive Academy + Safety Simulator (pedagogy ≠ engine ground truth)
- Privacy-by-architecture investigation (no persistence, no URL fetch)

These differentiators are **product-design claims**, not proven “globally unique” inventions. See `docs/P20_COMPETITIVE_DIFFERENTIATION.md`.

## How to run for judges / demo

TrustTrail is **not publicly deployed**. Evaluate locally via the GitHub repository:

```powershell
.\Start-Demo.ps1
.\Check-DemoHealth.ps1
```

Frontend: http://127.0.0.1:5173  
Backend health: http://127.0.0.1:5000/api/health  

Spoken demo: `docs/FINAL_DEMO_SCRIPT.md` (~2–3 min).  
Recording checklist: `docs/FINAL_DEMO_RECORDING_CHECKLIST.md`.  
Screenshots: `submission-assets/` (`01`–`12`, live local capture).  
**Video:** not claimed unless a recording is attached separately to the submission form.

## Technology stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS, React Router  
- **Backend:** Python, Flask, flask-cors  
- **Testing:** Pytest, Vitest, React Testing Library, Playwright  

**Runtime detection engine:** deterministic rule-based heuristics — **no AI/LLM model** at inference time.

## Privacy and security

- No accounts, no database, no investigation history, no persistent Academy progress
- Submitted URLs are never fetched
- Message bodies are not logged by application helpers
- Frontend does not write submissions to `localStorage` / `sessionStorage`
- See `docs/P3_SECURITY_REVIEW.md`, `docs/P11_SECURITY_PRIVACY_REVIEW.md`, `docs/P12_VERIFICATION_REPORT.md`

## Intended impact vs demonstrated impact

| Intended | Demonstrated |
|---|---|
| Help students slow down and verify independently | Working local product + synthetic scenarios + safety guide |
| Teach recognition via Academy / Simulator | Challenges, Signal Comparison, branching Safety Simulator |
| Measure learning gains | **Not measured** — P19 protocol only; **0 participants** |
| Informal student usability interviews | **Not collected** — evaluation conducted: **No** |

Do not invent prevented scams, user counts, testimonials, or accuracy rates.

## Honest limitations

- Heuristic indicators ≠ confirmed malice  
- No live TI / ML / sandboxing / URL visitation  
- Process-local rate limits  
- Illustrative evaluation corpus only  
- Local demo — not hosted SaaS  

## AI development-tool disclosure

TrustTrail was developed with assistance from **Cursor Agent** (and related AI coding assistance such as ChatGPT where used for planning/docs). The **runtime detection engine does not use an AI/LLM**. Not all code was independently handwritten; human review and local verification remain the author’s responsibility for submission accuracy.

## Main features (summary)

- Evidence-backed investigation + Unicode-safe highlights  
- Evidence-to-Impact Trail + Manipulation Map  
- Action Center + Detection Transparency  
- Academy Signal Comparison + Student Safety Simulator  
- Privacy-first local architecture  

