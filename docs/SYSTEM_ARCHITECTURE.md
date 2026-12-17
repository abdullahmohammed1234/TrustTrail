# TrustTrail — System Architecture

**Phase:** P0  
**Related:** `PRODUCT_REQUIREMENTS.md`, `API_CONTRACT.md`, `DETECTION_ENGINE.md`

---

## 1. Architectural goals

1. Clear separation between presentation (React/Vite) and analysis (Flask).
2. Typed JSON contracts at the boundary.
3. Detection logic isolated from HTTP concerns.
4. Zero persistence of user submissions.
5. Deployable as two independently hosted services.

## 2. High-level context

```
┌─────────────────────────────┐         HTTPS REST          ┌──────────────────────────────┐
│  Cloudflare Pages           │  ─────────────────────────► │  Public Python host          │
│  React + TypeScript + Vite  │  ◄───────────────────────── │  Flask API                   │
│  Tailwind UI                │         JSON report         │  Detection engine (in-proc)  │
└─────────────────────────────┘                             └──────────────────────────────┘
         │                                                            │
         │ static assets only                                         │ in-memory only
         ▼                                                            ▼
   CDN edge                                                    No database
                                                               No URL fetching
                                                               Ephemeral request scope
```

## 3. Repository layout (planned)

```
TrustTrail/
├── docs/                      # Architecture & product docs (this phase)
├── frontend/                  # Vite + React + TS + Tailwind
│   ├── src/
│   │   ├── api/               # Typed client + Zod/TS types
│   │   ├── components/        # Investigation UI
│   │   ├── lib/               # Highlight mapping, formatting
│   │   └── ...
│   └── ...
├── backend/                   # Flask app
│   ├── app/
│   │   ├── api/               # Routes, validation, serializers
│   │   ├── detection/         # Rules, scoring, evidence models
│   │   ├── models/            # Dataclasses / pydantic schemas
│   │   └── ...
│   └── tests/
├── samples/                   # Demo fixtures (benign / suspicious / high-risk)
├── README.md
└── ...
```

Monorepo with two deployable roots. No shared runtime dependency beyond the documented JSON contract.

## 4. Frontend architecture

### Responsibilities

- Capture and validate user input before network calls.
- Call `POST /api/investigate` (and health check).
- Render investigation report: severity, score breakdown, findings, highlights, URL cards, recommendations, education panels.
- Enforce safe text rendering and responsive layout.

### Key modules (planned)

| Module | Role |
|---|---|
| `InvestigationForm` | Mode toggle (message/URL), textarea/input, submit |
| `InvestigationReport` | Top-level report composition |
| `FindingList` / `FindingCard` | Evidence + explanation per rule |
| `HighlightViewer` | Message with marked spans from `highlights[]` |
| `UrlAnalysisPanel` | Structural URL breakdown |
| `RiskMeter` | Transparent score + contributing factors |
| `RecommendationList` | Actionable next steps |
| `api/client.ts` | Fetch wrapper + typed errors |
| `api/types.ts` | Shared contract types mirroring backend |

### Design system (UI)

- Surfaces: obsidian / charcoal (`#0B0F14`, `#121821`, `#1A222D`)
- Accent: emerald (`#10B981` family)
- Severity: amber / red scales
- Typography: distinctive but readable (e.g., Geist / IBM Plex / Source Serif pairing—finalized in P2)
- Motion: subtle fade/slide on report reveal; severity pulse restrained
- Avoid: purple AI gradients, dense dashboards, card spam in the hero

## 5. Backend architecture

### Layering

```
HTTP (Flask blueprints)
    ↓
Request validation (schema)
    ↓
Orchestrator (InvestigationService)
    ↓
┌─────────────┬──────────────────┬─────────────────┐
│ Text rules  │ URL analyzer     │ Scorer          │
└─────────────┴──────────────────┴─────────────────┘
    ↓
Response serializer → JSON
```

### Responsibilities

| Layer | Does | Does not |
|---|---|---|
| API | Parse JSON, enforce limits, CORS, rate limit | Business scoring |
| InvestigationService | Run analyzers, aggregate findings | Persist anything |
| Rules | Emit `Finding` + `Evidence` | Mutate global state |
| URL analyzer | Parse/structure/heuristic | Fetch remote content |
| Scorer | Deterministic weighted sum + caps | Call external AI |

### Process model

- Stateless request handlers.
- All analysis objects garbage-collected after response.
- Optional in-memory rate-limit counters only (acceptable; not user content).

## 6. Data flow (message investigation)

1. Client validates length/mode.
2. `POST /api/investigate` with `{ mode, message?, url?, channel? }`.
3. Server validates schema; rejects unsafe schemes / oversized bodies.
4. Extract URLs from message text (regex + urlparse hardening).
5. Run text rule pack → findings + highlights.
6. Run URL analyzer per extracted/submitted URL → URL findings.
7. Score aggregator computes `riskScore`, `severity`, factor breakdown.
8. Attach recommendations mapped from finding categories.
9. Return report JSON; drop request payload from memory.

## 7. Deployment architecture

| Component | Target | Notes |
|---|---|---|
| Frontend | Cloudflare Pages | Build from `frontend/`; env `VITE_API_BASE_URL` |
| Backend | Render / Railway / Fly.io (choose one in P5) | Gunicorn or waitress + Flask; HTTPS |
| DNS | Provider defaults or custom if time | Prefer short stable URLs for judges |
| Secrets | Host env vars | `CORS_ORIGINS`, `RATE_LIMIT_*` |

### Environment configuration

**Frontend**

- `VITE_API_BASE_URL` — public API origin

**Backend**

- `CORS_ORIGINS` — comma-separated allowlist
- `MAX_MESSAGE_CHARS` — default 8000
- `RATE_LIMIT_PER_MINUTE` — default e.g. 30
- `FLASK_ENV` / log level

## 8. Security architecture

1. **Trust boundary:** browser is untrusted; all validation server-side.
2. **No SSRF path:** detection must never open sockets to user hosts.
3. **Output encoding:** treat all user text as untrusted in UI.
4. **CORS allowlist** for browser clients.
5. **Body size limit** at WSGI/proxy and app layers.
6. **Dependency hygiene:** pin versions; avoid unnecessary packages.

## 9. Observability (minimal)

- `GET /api/health` → `{ status: "ok", version }`
- Structured error responses with stable `error.code`
- Submitted message bodies must never appear in application logs, exception traces, or monitoring payloads (metadata only: lengths, error codes, investigationId)

## 10. Extensibility (post-MVP, not scheduled)

- Additional rule packs (romance scam, crypto drain language)
- Optional opt-in URL reputation providers with clear provenance labels
- Exportable PDF/redacted report
- Local-only desktop wrapper

These are **not** in the hackathon MVP.

## 11. Risks & mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Backend host cold starts | Demo lag | Warm health ping before demo; choose low-cold-start plan |
| Over-scoped UI | Miss deadline | Single investigation page + report view only |
| False confidence language | Ethics / award fit | Copy review checklist in PRD |
| CORS / deploy misconfig | Broken public demo | Smoke checklist in implementation plan |
| Rule quality thin | Weak credibility | Focus on well-tested high-signal student scam patterns |
