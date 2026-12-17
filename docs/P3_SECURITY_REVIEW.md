# TrustTrail — P3 Security & Privacy Review

**Date:** 2026-12-16  
**Scope:** Hardening review of existing Flask API + React frontend  
**Status:** Checklist results for demo readiness (not a formal penetration test)

## Threat-review checklist

| Control | Result | Notes |
|---|---|---|
| No message persistence in browser storage | **Pass** | No `localStorage` / `sessionStorage` usage for submissions |
| No analytics / third-party submission of message content | **Pass** | No analytics SDKs; only API calls to configured backend |
| No frontend logging of submitted content | **Pass** | No `console.log` of message/URL payloads in app code |
| No message content in backend logs / exception traces | **Pass (tested)** | Safe log helpers + error handlers omit bodies; tests assert |
| No URL fetching / visiting | **Pass (tested)** | Detection path socket-blocked in tests; UI does not open URLs |
| No secrets in frontend bundles | **Pass** | Only public `VITE_API_BASE_URL`; no API keys |
| Production CORS not overly permissive | **Pass (code)** | Production requires explicit origins; `*` rejected at startup |
| Safe rendering of user content | **Pass** | React text nodes / no `dangerouslySetInnerHTML` |
| No stack-trace exposure to clients | **Pass** | Generic `INTERNAL_ERROR` messages only |
| Rate limiting abuse control | **Partial** | In-memory per-process limiter; see hosting limitation below |
| Proxy IP spoofing for rate limits | **Mitigated** | `TRUST_PROXY_HEADERS` default false; enable only behind trusted proxy |

## Rate limiting hosting limitation

The limiter is **process-local memory**. Multi-worker deployments multiply the effective budget approximately by worker count. For demo hosting, prefer a **single worker** or accept soft limits. Shared Redis-style limiting is out of scope for this hackathon.

## Unverified items

- End-to-end production TLS / CDN header behavior: **unverified until P5 deploy**
- Full WCAG audit with assistive technology users: **unverified** (automated/practical checks only)
- Playwright browser smoke: **not run in P3** (time reserved for unit/integration hardening)

## Residual risks

- Clients can still paste sensitive content; privacy relies on no persistence + operator discipline.
- Heuristic detection can false-positive/false-negative; UI must keep non-certainty language (verified in copy).
