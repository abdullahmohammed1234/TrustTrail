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

TrustTrail is a web application with a public product site and a two-stage investigation experience:

1. **Workspace** (`/investigate`) — paste a message or URL, or load a curated student demo scenario.
2. **Report** (`/report`) — tabbed overview, evidence, recommendations, learn, and technical details.

Analysis is deterministic and evidence-backed. Results are held in memory only for the session.

## Main features

- Marketing + product pages that match the investigation UI language
- Message and URL investigation modes
- Deterministic, modular detection rules
- Evidence citations for every finding
- Unicode-safe suspicious-text highlighting
- Transparent weighted scoring with visible contributions
- Educational technique explanations
- Curated student demo journey (live API — never hardcoded results)
- Privacy-first architecture: no accounts, no database, no message storage, no URL fetching

## Technology stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS, React Router
- **Backend:** Python, Flask, flask-cors
- **Testing:** Pytest (including illustrative evaluation corpus), Vitest, React Testing Library, Playwright (smoke)

## What makes TrustTrail different

TrustTrail is not marketed as an AI oracle or live threat-intel console. It is a **student-focused investigation workbench** that:

- Treats analysis as evidence-backed digital forensics lite
- Makes risk auditable via score contributions
- Teaches scam techniques while refusing confirmed-malice language by default
- Enforces privacy by architecture (stateless API, no fetch, no persistence)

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
- Demo script and refreshed submission screenshots
- Public production deployment is **not claimed** until it exists

## Future improvements

- Public HTTPS deployment for judge access without local setup
- Stronger multi-instance rate limiting if needed
- Expanded rule packs and lookalike coverage
- Optional redacted shareable report export

## Honest limitations (include in submission)

- Heuristic indicators ≠ confirmed malice
- No live TI / ML / sandboxing
- No URL visitation
- Process-local rate limits
- Small synthetic evaluation corpus is illustrative only
