# TrustTrail — Hackathon Submission Draft

**Event:** Dev Winter of Creativity  
**Target category:** Cybersecurity & Digital Privacy Excellence  
**Status:** Draft for submission (not submitted by this document)

---

## Project title

TrustTrail

## Short tagline

Explainable scam investigation for students — evidence first, certainty never assumed.

## Problem

Students regularly receive suspicious digital communications: phishing SMS, fake scholarship portals, tuition-payment scams, and messaging-app social engineering. Existing tools often give opaque scores, require invasive inbox integrations, or assume security expertise students do not have.

## Motivation

Digital privacy and cybersecurity education work best when tools are transparent. Students deserve an investigation aid that shows *why* something looks suspicious, refuses false certainty, and does not retain their pasted messages.

## Target audience

University and college students, plus peer mentors who help classmates triage suspicious messages.

## Solution

TrustTrail is a web application where a student pastes a suspicious message or URL and receives an explainable investigation report: evidence-backed indicators, highlighted text, URL structural analysis, a transparent heuristic risk score, practical recommendations, and short educational explanations of detected techniques.

## Main features

- Message and URL investigation modes
- Deterministic, modular detection rules
- Evidence citations for every finding
- Unicode-safe suspicious-text highlighting
- Transparent weighted scoring with visible contributions
- Educational technique explanations
- Privacy-first architecture: no accounts, no database, no message storage, no URL fetching

## Technology stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS
- **Backend:** Python, Flask, flask-cors
- **Testing:** Pytest, Vitest, React Testing Library, Playwright (smoke)
- **Planned deploy:** Cloudflare Pages + publicly reachable Python host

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

- Working local end-to-end investigation flow
- Documented API contract and detection methodology
- Automated backend and frontend tests
- Hardened CORS / input validation / process-local rate limiting
- Demo script and submission assets prepared
- Public production deployment planned as a subsequent phase

## Future improvements

- Public HTTPS deployment for judge access without local setup
- Stronger multi-instance rate limiting if needed
- Expanded rule packs and lookalike coverage
- Optional redacted shareable report export

## Privacy and security considerations

- No authentication surface area (intentionally out of scope for MVP)
- No persistent storage of submissions
- Message bodies excluded from application logs and client-facing error traces
- Submitted URLs are analyzed structurally only—never fetched
- Production CORS must be an explicit allowlist (wildcard rejected)
- Heuristic results are educational indicators, not legal or forensic conclusions

## External tools, APIs, templates, and pre-existing components disclosure

TrustTrail is an original application. It was **not** built as a thin wrapper over a commercial scam-detection API. It **does** use common open-source frameworks and tooling:

| Component | Role |
|---|---|
| React / React DOM | UI library |
| TypeScript | Typed frontend |
| Vite | Frontend bundler and dev server |
| Tailwind CSS | Utility styling |
| Vitest + Testing Library | Frontend unit/component tests |
| Playwright | Optional browser smoke tests |
| Flask + flask-cors | HTTP API and CORS |
| Gunicorn (dependency) | Production WSGI server candidate |
| Pytest (+ pytest-cov) | Backend tests |
| Python standard library (`urllib.parse`, `re`, etc.) | URL parsing and text matching |
| Google Fonts (Syne, Manrope, IBM Plex Mono) | Typography loaded by the UI |
| Cursor / AI-assisted development tools | Used during implementation and documentation |

**Not used:** paid threat-intelligence APIs, LLM-as-primary-detector services, authentication providers, databases, inbox OAuth integrations, or pre-built commercial phishing dashboards.

## Theme alignment (Cybersecurity & Digital Privacy)

TrustTrail advances cybersecurity literacy and digital privacy by design: students learn to inspect evidence without surrendering message contents to a retention system, and without the product pretending to have live reputation omniscience it does not have.
