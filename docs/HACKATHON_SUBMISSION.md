# TrustTrail — Hackathon Submission Draft

**Event:** Dev Winter of Creativity  
**Target category:** Cybersecurity & Digital Privacy Excellence  
**Status:** Draft for submission (not submitted by this document)

---

## Project title

TrustTrail

## Short tagline

Don't just detect suspicious messages. Understand the threat.

## Problem

Students regularly receive suspicious digital communications: phishing SMS, fake scholarship portals, tuition-payment scams, fraudulent internships, and marketplace social engineering. Existing tools often give opaque scores, require invasive inbox integrations, or assume security expertise students do not have.

## Motivation

Digital privacy and cybersecurity education work best when tools are transparent. Students deserve an investigation aid that shows *why* something looks suspicious, refuses false certainty, and does not retain their pasted messages.

## Target audience

University and college students, plus peer mentors who help classmates triage suspicious messages.

## Solution

TrustTrail is a locally runnable web application with a public-style product site and an investigation journey:

**Investigate → Understand → Act → Learn**

1. **Workspace** (`/investigate`) — paste a message or URL, or load a curated student demo scenario.
2. **Report** (`/report`) — overview, evidence, **Action Center**, learn, detection transparency, and technical details.
3. **Academy** (`/academy`) — Spot-the-Scam challenges with **TrustTrail Signal Comparison** (same live investigation API; pedagogical key kept separate).

Analysis is deterministic and evidence-backed. Results and Academy progress are held in memory only for the session.

## How to run for judges / demo

TrustTrail is **not publicly deployed**. Evaluate locally:

```powershell
# One-time setup — see docs/LOCAL_DEMO.md
.\Start-Demo.ps1
.\Check-DemoHealth.ps1
```

Frontend: http://127.0.0.1:5173  
Backend health: http://127.0.0.1:5000/api/health  

Repository: clone this project and follow `README.md` / `docs/LOCAL_DEMO.md`.

## Main features

- Marketing + product pages aligned with the investigation UI
- Message and URL investigation modes
- Deterministic, modular detection rules
- Evidence citations for every finding
- Unicode-safe suspicious-text highlighting
- Transparent weighted scoring with visible contributions
- Educational technique explanations
- **Action Center** — contextual next steps derived from actual findings (never “confirmed malicious”)
- **Detection Transparency Center** — what can be checked, what was found, what cannot be verified
- **TrustTrail Academy** — interactive scam-recognition challenges with **Signal Comparison** (pedagogical answers vs live `/api/investigate` findings), plus a student digital safety guide (session-only progress)
- Curated student demo journey (live API — never hardcoded results)
- Privacy-first architecture: no accounts, no database, no message storage, no URL fetching
- Local demo launcher + pre-demo health check scripts

## Technology stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS, React Router
- **Backend:** Python, Flask, flask-cors
- **Testing:** Pytest (including illustrative evaluation corpus), Vitest, React Testing Library, Playwright (smoke)

## What makes TrustTrail different

TrustTrail is not marketed as an AI oracle or live threat-intel console. It is a **student-focused investigation workbench** that:

- Treats analysis as evidence-backed digital forensics lite
- Makes risk auditable via score contributions
- Teaches scam techniques through Academy challenges tied to the real engine — refusing confirmed-malice language by default
- Enforces privacy by architecture (stateless API, no fetch, no persistence, no stored learning progress)

## Practical applications

- Checking a financial-aid or IT-desk SMS before clicking
- Teaching student orgs how phishing language works
- Demonstrating privacy-conscious cyber tooling to educators and judges

## Current implementation status

- Polished landing + product/methodology/privacy/about pages
- Working local end-to-end investigation flow with routed workspace/report
- Documented API contract and detection methodology
- Automated backend and frontend tests + Playwright smoke
- Illustrative synthetic evaluation corpus (documented; **not** a real-world accuracy claim)
- Hardened CORS / input validation / process-local rate limiting
- Demo script, local launcher, health check, and submission screenshots
- **No public production deployment** (explicit product decision for this submission)

## Future improvements

- Optional public HTTPS deployment if hosting is added later
- Stronger multi-instance rate limiting if needed
- Expanded rule packs and lookalike coverage
- Optional redacted shareable report export

## Honest limitations (include in submission)

- Heuristic indicators ≠ confirmed malice
- No live TI / ML / sandboxing
- No URL visitation
- Process-local rate limits
- Small synthetic evaluation corpus is illustrative only
- Demonstrated locally — not a hosted SaaS
