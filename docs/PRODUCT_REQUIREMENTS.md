# TrustTrail — Product Requirements Document

**Project:** TrustTrail  
**Hackathon:** Dev Winter of Creativity  
**Target award:** Cybersecurity & Digital Privacy Excellence  
**Deadline:** December 17, 2026, 3:00 PM PDT  
**Phase:** P0 (requirements)  
**Status:** Draft for implementation authorization  

---

## 1. Problem statement

Students regularly receive suspicious digital communications: phishing SMS, fake scholarship portals, tuition-payment scams, job-offer credential harvesting, and messaging-app social engineering. Existing tools either:

- Give opaque “risk scores” with little explanation, or
- Assume security expertise the user does not have, or
- Require installing extensions / granting inbox access.

Students need a **privacy-preserving, explainable investigation workspace** that teaches *why* something looks suspicious—without claiming certainty it is malicious.

## 2. Target users

| Persona | Need | Constraint |
|---|---|---|
| University / college student | Quick check of a message or link before clicking or paying | Limited security knowledge; mobile-first habits |
| Student org officer / RA | Triage reports from peers | Needs shareable, readable findings |
| Hackathon judges / reviewers | Evaluate engineering credibility and privacy posture | Must see transparent methodology |

**Primary user:** a student who pasted a suspicious message or URL and wants a clear investigation report in under 60 seconds.

## 3. Product principles

1. **Suspicious ≠ confirmed malicious.** Language must never assert “this is a scam” as fact unless evidence is conclusive (which local rules alone rarely are).
2. **Every finding cites evidence** (exact span, URL component, or structural property).
3. **No storage of submitted content.** Analyze in-memory; discard after response.
4. **No automatic URL visitation.** Structural and heuristic analysis only.
5. **Educational by default.** Each technique finding includes a short plain-language explanation.
6. **Works offline of paid APIs.** Detection is deterministic local rules + optional free/public signals only if time allows and clearly labeled.

## 4. Core user journeys

### Journey A — Investigate a pasted message (primary MVP)

1. User opens TrustTrail.
2. Selects **Message** investigation mode.
3. Pastes message text (optional subject / channel label).
4. Optionally pastes any URLs found (or system extracts them from text).
5. Clicks **Investigate**.
6. Receives an investigation report: severity, indicators, highlighted text, URL analysis, explanations, recommendations.
7. Optionally copies a redacted summary (no full original message required in export).

### Journey B — Investigate a URL only

1. User selects **URL** mode.
2. Pastes a single URL.
3. Receives structural analysis, brand/impersonation heuristics, and risk assessment—without fetching the page.

### Journey C — Learn from findings (secondary)

1. User expands an educational panel for a detected technique (e.g., urgency bait, lookalike domain).
2. Reads what the technique is, why it works, and what to do next.

### Journey D — Demo / judge walkthrough (submission)

1. Presenter loads sample fixtures (benign, suspicious, high-risk).
2. Runs investigations live.
3. Shows API contract, test suite, and privacy guarantees.

## 5. MVP features (in scope)

| ID | Feature | Acceptance sketch |
|---|---|---|
| F1 | Message investigation form | Accepts text ≤ configured max length; validates input |
| F2 | URL investigation form | Accepts one URL; rejects invalid schemes |
| F3 | Deterministic detection engine | Modular rules; independently testable |
| F4 | Evidence-backed findings | Each finding includes evidence refs |
| F5 | Suspicious text highlighting | Frontend maps evidence spans to UI marks |
| F6 | URL structural analysis | Scheme, host, path, query, punycode, lookalike heuristics |
| F7 | Transparent risk assessment | Documented scoring; severity bands; no black-box AI |
| F8 | Safety recommendations | Contextual, non-alarmist guidance |
| F9 | Educational technique cards | One short explanation per matched technique family |
| F10 | REST API | Typed request/response per `API_CONTRACT.md` |
| F11 | Privacy UX | Explicit “we don’t store submissions” + no persistence layer |
| F12 | Public deployment | Frontend on Cloudflare Pages; backend publicly reachable |
| F13 | Demo fixtures | ≥3 curated samples for live demo |
| F14 | Test suite | Backend pytest + frontend Vitest for core paths |

## 6. Explicit exclusions (out of scope)

- Authentication / user accounts  
- Database or analysis history  
- Browser extensions / mobile apps  
- Email inbox OAuth integrations  
- Automatic fetching or crawling of submitted URLs  
- Paid threat-intelligence APIs  
- Unverified “live” blocklists presented as ground truth  
- LLM-as-primary-detector (optional future; not MVP)  
- Multi-tenant admin dashboards  
- Real-time collaborative investigation  

## 7. Functional requirements

### 7.1 Input

- Message body: UTF-8 text, max **8,000** characters (configurable constant).
- URL: max **2,048** characters; schemes limited to `http`, `https` (reject `javascript:`, `data:`, etc.).
- Optional metadata: `channel` enum (`sms`, `email`, `chat`, `other`) — advisory only for heuristics weighting, not required.

### 7.2 Output (investigation report)

Must include:

- `investigationId` — ephemeral UUID for client correlation only (not stored server-side).
- `analyzedAt` — ISO-8601 timestamp.
- `severity` — `info` | `low` | `medium` | `high` | `critical`.
- `riskScore` — integer 0–100 with transparent breakdown.
- `summary` — short human-readable verdict framed as *indicators*, not conviction.
- `findings[]` — rule hits with evidence and explanations.
- `highlights[]` — text ranges for UI marking.
- `urls[]` — per-URL structural analysis.
- `recommendations[]` — ordered practical next steps.
- `disclaimer` — fixed legal/educational disclaimer string.

### 7.3 Non-functional

| Area | Requirement |
|---|---|
| Latency | p95 investigation &lt; 2s for typical message on deployed backend |
| Availability | Public HTTPS frontend + backend during judging window |
| Privacy | No disk persistence of submission bodies; no analytics of pasted content |
| Security | Input length limits, content-type checks, CORS allowlist, rate limiting if feasible |
| Accessibility | Keyboard-usable primary flow; sufficient contrast on dark theme |
| Responsiveness | Usable at 375px width and desktop |

## 8. Privacy & security requirements

1. **No storage:** submissions exist only in request memory for the duration of analysis.
2. **No URL fetch:** engine must not perform outbound HTTP to user-supplied hosts.
3. **Sanitize display:** frontend escapes/renders text safely; never `dangerouslySetInnerHTML` on raw input.
4. **Logging / telemetry:** submitted message bodies must not appear in application logs, exception traces, or monitoring/alerting payloads. Prefer sizes, error codes, and `investigationId` only; do not log full URLs with secrets in query strings.
5. **Secrets:** env-based config only; never commit keys.
6. **CORS:** restrict to known frontend origin(s).
7. **Rate limit:** best-effort IP rate limit on `/api/investigate` to reduce abuse.

## 9. Success metrics (hackathon)

- Working public demo URL.
- ≥1 end-to-end investigation path verified manually + automated tests.
- Clear originality: explainable student-focused investigation UX (not a clone of VirusTotal UI).
- Judges can understand risk methodology from UI + docs in &lt; 3 minutes.
- Submission materials complete: demo video/script, README, architecture docs.

## 10. Acceptance criteria (product-level)

- [ ] User can investigate a message and see severity, findings, highlights, and recommendations.
- [ ] User can investigate a URL-only submission.
- [ ] UI language distinguishes suspicious indicators from confirmed malice.
- [ ] Every finding shows evidence the user can verify visually.
- [ ] Privacy statement is visible near the submit action.
- [ ] Demo fixtures reproduce expected severities in tests.
- [ ] Application is publicly reachable for judges.

## 11. Constraints & realism

Solo developer; ~1 day remaining. Scope is intentionally narrow: **one polished investigation loop**, strong detection modularity, excellent presentation, solid tests—not platform breadth.
