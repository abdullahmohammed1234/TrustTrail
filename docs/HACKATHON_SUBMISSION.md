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

An explainable, privacy-conscious student safety platform that connects scam investigation, practical response, and interactive digital-safety education.

## Problem

Students regularly receive suspicious digital communications: phishing SMS, fake scholarship portals, tuition-payment scams, fraudulent internships, and marketplace social engineering. Existing tools often give opaque scores, require invasive inbox integrations, or assume security expertise students do not have.

## Target audience

University and college students, plus peer mentors who help classmates triage suspicious messages.

## Solution

**Landing → Investigate → Understand Evidence → Evidence-to-Impact → Act → Learn**

1. **Workspace** (`/investigate`) — paste a message or URL, or load a curated student demo scenario.
2. **Report** (`/report`) — overview, evidence, **Evidence-to-Impact Trail**, Action Center, learn, detection transparency, technical details.
3. **Academy** (`/academy`) — Spot-the-Scam challenges with **Signal Comparison** (pedagogical key vs live API; discrepancy explanations) and session-only learning recap.

Analysis is deterministic and evidence-backed. Results and Academy progress are held in memory only for the session.

## Originality (honest)

Relative to a conventional phishing score widget, TrustTrail adds:
- Student-specific synthetic scenarios
- Explainable evidence with quotes
- Evidence-to-Impact Trail (signal → technique → possible consequence → safer response)
- Practical Action Center steps grounded in findings
- Interactive Academy with pedagogy ↔ engine comparison (engine is not ground truth)
- Privacy-by-architecture investigation (no persistence, no URL fetch)

These differentiators are **product-design claims**, not proven “globally unique” inventions.

## How to run for judges / demo

TrustTrail is **not publicly deployed**. Evaluate locally via the GitHub repository:

```powershell
.\Start-Demo.ps1
.\Check-DemoHealth.ps1
```

Frontend: http://127.0.0.1:5173  
Backend health: http://127.0.0.1:5000/api/health  

Spoken demo: `docs/DEMO_SCRIPT.md` (scholarship-first, ~2–3 min).  
Screenshots: `submission-assets/` (captured from the live local app).  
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
| Teach recognition via Academy | Interactive challenges + Signal Comparison + session recap |
| Measure learning gains | **Not demonstrated** — evaluation plan only (`docs/P14_EDUCATION_AND_IMPACT_AUDIT.md`) |
| Informal student usability interviews | **Not collected in P17** — future evaluation only |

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
- Evidence-to-Impact Trail  
- Action Center + Detection Transparency  
- Academy Signal Comparison + session learning recap  
- Privacy-first local architecture  
