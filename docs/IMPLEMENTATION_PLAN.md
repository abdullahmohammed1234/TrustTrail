# TrustTrail — Implementation Plan

**Deadline:** December 17, 2026, 3:00 PM PDT  
**Constraint:** Solo developer; phases authorized sequentially  
**Current phase:** P0 (documentation only)

---

## 1. Guiding strategy

Ship a **narrow, excellent** vertical slice:

1. Credible detection engine with tests  
2. Clean API contract  
3. Polished single-page investigation UX  
4. Public deployment  
5. Compelling demo + submission narrative  

Do **not** expand into auth, history, AI providers, or extensions.

## 2. Phase map

| Phase | Name | Deliverables | Exit criteria |
|---|---|---|---|
| **P0** | Spec & architecture | 6 docs in `docs/` | Docs complete; await auth for P1 |
| **P1** | Backend skeleton + detection MVP | Flask app, models, engine, pytest | `/health` + `/investigate` work locally; core rules tested |
| **P2** | Frontend MVP UI | Vite/React/TS/Tailwind investigation flow | End-to-end local demo against backend |
| **P3** | Hardening & polish | Validation, CORS, rate limit, UX polish, samples | Privacy/security checklist pass; responsive UI |
| **P4** | Tests & demo pack | Expand tests; fixtures; README; demo script | Automated tests green; demo reproducible |
| **P5** | Deploy & submission | Cloudflare Pages + Python host; submission materials | Public URLs live; smoke test; hackathon form ready |

Each phase requires **explicit user authorization** before work begins.

## 3. P0 — Spec & architecture (this phase)

### Tasks

- [x] Inspect repository (empty greenfield)
- [x] Author `PRODUCT_REQUIREMENTS.md`
- [x] Author `SYSTEM_ARCHITECTURE.md`
- [x] Author `DETECTION_ENGINE.md`
- [x] Author `API_CONTRACT.md`
- [x] Author `IMPLEMENTATION_PLAN.md`
- [x] Author `TEST_STRATEGY.md`
- [x] P0 completion report; wait for P1 authorization

### Non-tasks

- No application code
- No dependency installation
- No deployment

## 4. P1 — Backend skeleton + detection MVP

### Implement

1. `backend/` Flask project structure  
2. Pydantic/dataclass models matching `API_CONTRACT.md`  
3. Detection engine modules per `DETECTION_ENGINE.md`  
4. `POST /api/investigate`, `GET /api/health`  
5. Input validation & size limits  
6. Pytest for rules, scoring, API validation  

### Acceptance

- Investigate message + URL modes return contract-valid JSON  
- Fixtures produce expected severity bands  
- Offsets use Unicode code points; invalid/out-of-range spans omitted safely  
- Unicode fixtures (emoji, accented, mixed-language) covered in pytest  
- No outbound HTTP from detection code  
- Message bodies never logged or attached to exception/monitoring payloads  
- Unit tests cover ≥8 rules and scoring caps  

### Risks

- Spending too long on lookalike sophistication → ship simple skeleton + Levenshtein on a tiny brand list  
- Pydantic vs dataclasses bikeshed → pick Pydantic v2 if fast, else dataclasses + manual validation  

## 5. P2 — Frontend MVP

### Implement

1. Vite + React + TS + Tailwind scaffold  
2. Typed API client  
3. Investigation form (message/URL modes)  
4. Report view: severity, score breakdown, findings, highlights, URL panel, recommendations, techniques  
5. Privacy notice near submit  
6. Design tokens: obsidian/charcoal + emerald + severity colors  

### Acceptance

- Local E2E manual path works  
- Highlights align with evidence spans for ASCII **and** Unicode fixtures (emoji, accented, mixed-language) via code-point→UTF-16 helper  
- Copy uses indicator language  
- Mobile layout usable at 375px  

### Risks

- Over-building dashboard chrome → **one** investigation page  
- Highlight index bugs with emoji → mandatory `codePoints` helper + fixtures from `TEST_STRATEGY.md`  

## 6. P3 — Hardening & polish

### Implement

1. CORS allowlist  
2. Best-effort rate limiting  
3. Error states / loading / empty states  
4. Masking guidance for sensitive query keys in UI  
5. Sample library in `samples/`  
6. Micro-animations (report enter, severity emphasis)  
7. Accessibility pass (focus, contrast, labels)  

### Acceptance

- Security/privacy checklist in PRD checked  
- Three demo samples behave as documented  
- No message bodies in logs, exception traces, or monitoring payloads  
 

## 7. P4 — Tests & demo pack

### Implement

1. Expand pytest coverage (edge cases, validation)  
2. Vitest for highlight mapper + client error handling  
3. Playwright smoke **only if time remains**  
4. README with run/deploy/demo instructions  
5. Demo script (3–5 minutes) aligned to award rubric  

### Acceptance

- `pytest` and `vitest` pass  
- Demo script runnable without improvisation  

## 8. P5 — Deploy & submission

### Implement

1. Deploy backend to Render/Railway/Fly (choose fastest path)  
2. Deploy frontend to Cloudflare Pages with `VITE_API_BASE_URL`  
3. Production smoke: health + one investigate call  
4. Record demo video / screenshots  
5. Complete hackathon submission text emphasizing originality, privacy, explainability  

### Acceptance

- Judges can use public URL without local setup  
- Backend CORS permits production frontend origin  
- Submission checklist complete before 3:00 PM PDT  

## 9. Time budget (realistic)

Assuming work authorization begins immediately after P0:

| Phase | Budget |
|---|---|
| P1 | 3.5–4.5 h |
| P2 | 3.5–4.5 h |
| P3 | 2–3 h |
| P4 | 1.5–2 h |
| P5 | 1.5–2.5 h |
| Buffer / sleep / submission writing | remainder |

If behind schedule: **cut Playwright, cut advanced lookalikes, cut rate-limit sophistication**—preserve engine tests, UI clarity, and public deploy.

## 10. Demonstration strategy

### Live flow (target ≤5 minutes)

1. **Problem:** student SMS phishing / tuition scams; opaque tools fail students.  
2. **Privacy:** no storage, no URL fetch—show statement in UI.  
3. **Benign sample:** low/info → builds trust.  
4. **Suspicious financial-aid SMS:** highlights + URL structure + explanations.  
5. **Critical combo sample:** score breakdown transparency.  
6. **Engineering:** open architecture docs / test run / API contract.  
7. **Close:** educational techniques + recommendations; award-category fit (privacy + cyber).

### Demo assets

- `samples/benign_newsletter.txt`  
- `samples/suspicious_finaid_sms.txt`  
- `samples/critical_giftcard_phish.txt`  
- Optional recorded JSON responses for backup if API is down  

### Backup plan

If backend is cold/down: show local run + recorded response screenshots; restart host; hit `/api/health` before presenting.

## 11. Originality angle (submission narrative)

TrustTrail is not a generic “AI scam detector.” It is a **student-focused investigation workbench** that:

- Treats analysis as **evidence-backed digital forensics lite**  
- Makes risk **auditable**  
- Teaches techniques while refusing false certainty  
- Enforces privacy by architecture (stateless, no fetch, no DB)

## 12. Dependencies to introduce (later phases)

**Backend (expected):** Flask, flask-cors, gunicorn/waitress, pytest, pydantic (optional), tldextract (optional)

**Frontend (expected):** React, TypeScript, Vite, Tailwind, Vitest, Testing Library

**Avoid unless necessary:** heavy UI kits, state management libraries, ORM, AI SDKs

## 13. Authorization gate

**Stop after P0.** Do not scaffold apps until the user explicitly authorizes **P1**.
