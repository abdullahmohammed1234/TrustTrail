# TrustTrail — API Contract

**Version:** `2026-12-16.0`  
**Style:** REST + JSON  
**Encoding:** UTF-8  
**Phase:** P0  

This document is the source of truth for frontend/backend typing. Changes require coordinated updates.

---

## 1. Base URL

- Local: `http://127.0.0.1:5000`
- Production: set via `VITE_API_BASE_URL` (no trailing slash)

All API routes are prefixed with `/api`.

## 2. Common conventions

### Headers

- Request: `Content-Type: application/json`
- Response: `Content-Type: application/json`

### Error envelope

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Human-readable summary",
    "details": [
      { "field": "message", "issue": "must be at most 8000 characters" }
    ]
  }
}
```

### Error codes

| Code | HTTP | Meaning |
|---|---|---|
| `VALIDATION_ERROR` | 400 | Schema / constraint failure |
| `UNSUPPORTED_MODE` | 400 | Unknown investigation mode |
| `PAYLOAD_TOO_LARGE` | 413 | Body exceeds limit |
| `RATE_LIMITED` | 429 | Too many requests |
| `INTERNAL_ERROR` | 500 | Unexpected failure |

### Disclaimer (fixed string)

Every successful investigation response includes:

```text
TrustTrail highlights suspicious indicators for educational purposes. Findings are not confirmation of criminal activity, and TrustTrail does not fetch or detonate submitted URLs.
```

## 3. `GET /api/health`

### Response `200`

```json
{
  "status": "ok",
  "version": "0.1.0",
  "service": "trusttrail-api"
}
```

## 4. `POST /api/investigate`

Primary endpoint. Stateless. Does not persist the submission.

### Request body

```json
{
  "mode": "message",
  "message": "string (required for mode=message)",
  "url": "string (required for mode=url; optional for message)",
  "channel": "sms"
}
```

#### Fields

| Field | Type | Required | Constraints |
|---|---|---|---|
| `mode` | `"message"` \| `"url"` | yes | — |
| `message` | string | if `mode=message` | 1…8000 chars after trim; empty rejected |
| `url` | string | if `mode=url` | 1…2048 chars; must parse as `http`/`https` URL |
| `channel` | `"sms"` \| `"email"` \| `"chat"` \| `"other"` | no | advisory heuristic context |

#### Validation rules

1. `mode=message` → `message` required; `url` optional extra URL to include.
2. `mode=url` → `url` required; `message` must be omitted or empty.
3. Reject schemes other than `http`/`https`.
4. Reject null bytes and control-character-only payloads.
5. Trim outer whitespace **before** analysis. All `start`/`end` offsets are relative to the **post-trim** message string the client submitted after the same trim rules (clients should trim consistently, or treat offsets as applying to the exact `message` string sent in the JSON body after server-side trim). Server analyzes the trimmed string; it does **not** echo that string back.

### Response `200`

```json
{
  "contractVersion": "2026-12-16.0",
  "investigationId": "550e8400-e29b-41d4-a716-446655440000",
  "analyzedAt": "2026-12-17T01:00:00Z",
  "mode": "message",
  "input": {
    "channel": "sms",
    "messageLength": 420,
    "urlProvided": true
  },
  "severity": "high",
  "riskScore": 72,
  "summary": "Multiple indicators consistent with credential harvesting and urgency bait were detected. Treat this message as high risk until verified through official channels.",
  "disclaimer": "TrustTrail highlights suspicious indicators for educational purposes. Findings are not confirmation of criminal activity, and TrustTrail does not fetch or detonate submitted URLs.",
  "highlightEncoding": "unicode-codepoint",
  "breakdown": {
    "base": 0,
    "contributions": [
      {
        "findingId": "credential_harvest.login_request#0",
        "ruleId": "credential_harvest.login_request",
        "points": 22
      }
    ],
    "capsApplied": ["category:urgency<=40"],
    "finalScore": 72
  },
  "findings": [
    {
      "id": "credential_harvest.login_request#0",
      "ruleId": "credential_harvest.login_request",
      "category": "credential_harvest",
      "title": "Credential or verification secret requested",
      "severityHint": "high",
      "confidence": "high",
      "explanation": "The message asks for login secrets. Legitimate campus services rarely request passwords over SMS.",
      "technique": "credential_harvesting",
      "weight": 22,
      "evidence": [
        {
          "kind": "text_span",
          "source": "message",
          "start": 48,
          "end": 71,
          "quote": "reply with your password"
        }
      ]
    }
  ],
  "highlights": [
    {
      "start": 48,
      "end": 71,
      "findingId": "credential_harvest.login_request#0",
      "category": "credential_harvest"
    }
  ],
  "urls": [
    {
      "raw": "http://secure-financialaid-help.com/login",
      "normalized": "http://secure-financialaid-help.com/login",
      "parseOk": true,
      "scheme": "http",
      "host": "secure-financialaid-help.com",
      "registrableDomain": "secure-financialaid-help.com",
      "path": "/login",
      "queryKeys": [],
      "flags": ["non_https"],
      "findings": []
    }
  ],
  "recommendations": [
    {
      "id": "rec.no_credentials",
      "priority": 1,
      "text": "Do not enter passwords, OTP codes, or student portal credentials from this message."
    },
    {
      "id": "rec.official_channel",
      "priority": 2,
      "text": "Contact financial aid using a phone number or URL published on your school's official site."
    }
  ],
  "techniques": [
    {
      "key": "credential_harvesting",
      "title": "Credential harvesting",
      "summary": "Attackers impersonate trusted offices and ask you to 'verify' an account so they can steal passwords or session codes."
    }
  ]
}
```

### Field notes

| Field | Notes |
|---|---|
| `investigationId` | UUID v4 generated per response; **not** stored |
| `input` | Echo metadata only—**do not** echo full message body in responses (privacy). Frontend already has the text. |
| `input.messageLength` | Count of **Unicode code points** in the analyzed (trimmed) message |
| `highlightEncoding` | Always `"unicode-codepoint"` (see §4.1) |
| `findings[].id` | Stable within response; `ruleId` + occurrence suffix |
| `urls[].findings` | URL-specific findings; also flattened into top-level `findings` **or** kept nested only—**MVP decision: flatten into top-level `findings` AND nest under `urls` for UI grouping** (duplicate ids allowed only once at top level) |

**Final MVP rule:** URL findings appear in `urls[i].findings` and are **also** included in top-level `findings` with the same `id` (single list for scoring). Frontend should render from top-level for score, nested for URL cards.

### 4.1 Highlight and evidence offsets (binding)

**Wire encoding:** `highlightEncoding` is the constant string `"unicode-codepoint"`.

**Definition:** Every `start` / `end` on `highlights[]` and on `evidence[]` items with `kind: "text_span"` is a **Unicode code-point index** into the analyzed message string:

- `start` inclusive, `end` exclusive
- Index `0` is the first code point
- Length of a string for bounds checks is the number of Unicode code points (Python 3: `len(str)`; **not** UTF-8 byte length; **not** JavaScript UTF-16 `String.length` when astral characters are present)

This matches Python 3 `str` indexing for typical BMP and astral characters (each Unicode code point is one Python `str` index, including emoji that are a single code point). Sequences that are multiple code points (e.g. emoji + variation selector + ZWJ sequences) are indexed **per code point**, not per grapheme cluster. MVP does not attempt grapheme-cluster boundaries.

**Backend emission rules:**

1. Engines must compute spans using code-point indices on the analyzed message.
2. Before serialization, validate every text span:
   - `start` and `end` are integers
   - `0 <= start < end <= message_codepoint_length`
   - `message[start:end] == quote` when `quote` is present (quote may be truncated for display length caps; if truncated, `quote` must equal a prefix of `message[start:end]` and an explicit `quoteTruncated: true` may be added later—**MVP:** keep quotes short enough that full equality holds, max 200 code points)
3. **Invalid or out-of-range offsets must not be returned.** Drop that evidence span / highlight (and if a finding then has zero evidence, drop or demote per engine policy—MVP: drop the invalid span; if none remain, omit the finding). Never raise an unhandled exception that would leak the message into traces.
4. Do not “clamp” silently into wrong text; prefer omit over mis-highlight.

**Frontend conversion (Unicode code points → JavaScript UTF-16):**

JavaScript strings are UTF-16 code units. `String.prototype.length`, `substring`, and index-based loops count **UTF-16 code units**, so a single emoji (e.g. `U+1F480`) has JS length `2` but **one** Unicode code point.

Required helper (planned `frontend/src/lib/codePoints.ts`):

1. Convert the client message to an array of code points, e.g. `[...message]` or `Array.from(message)`.
2. To map API `[start, end)` → UTF-16 indices for DOM/`substring`:
   - `utf16Start = codePoints.slice(0, start).join("").length`
   - `utf16End = codePoints.slice(0, end).join("").length`
3. Alternatively iterate with `for...of` / `codePointAt` to build a code-point→UTF-16 offset table once per render.
4. **Never** apply API offsets directly via `message.substring(start, end)` when the message may contain astral characters.
5. If a converted range is empty, inverted, or exceeds `message.length` in UTF-16 space after conversion, **skip that highlight** in the UI (safe reject); do not crash.

Contract tests and Vitest must cover emoji, accented, and mixed-language fixtures (see `TEST_STRATEGY.md`).

### Response `400` example

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid investigation request",
    "details": [
      { "field": "url", "issue": "scheme must be http or https" }
    ]
  }
}
```

## 5. TypeScript mirror (frontend)

Frontend shall define equivalent types in `frontend/src/api/types.ts`. Optional runtime validation with Zod if dependency cost is acceptable; otherwise TypeScript types + defensive checks.

## 6. Python mirror (backend)

Use dataclasses or Pydantic v2 models in `backend/app/models/`. Serialization must match this document exactly (camelCase JSON).

**JSON naming:** camelCase in wire format. Python may use snake_case internally with aliases.

## 7. CORS

- Allow methods: `GET`, `POST`, `OPTIONS`
- Allow headers: `Content-Type`
- Origins: from `CORS_ORIGINS`

## 8. Rate limiting

- Best-effort per-IP limit on `POST /api/investigate`
- On exceed: HTTP 429 + `RATE_LIMITED`
- Headers (optional if time): `X-RateLimit-Remaining`

## 9. Privacy contract

1. Request bodies are not written to disk by application code.
2. Successful responses do not echo the raw `message` field.
3. **Submitted message bodies must not appear in application logs, exception traces, or monitoring/alerting payloads.** Log only safe metadata (e.g. `investigationId`, `mode`, `messageLength`, error `code`, latency). Exception handlers must not attach request JSON or `message`/`url` string values to stack-trace reporting. If a logging/monitoring SDK captures request bodies by default, disable that behavior for `/api/investigate`.
4. Full submitted URLs should be treated as sensitive in logs (may contain tokens in query strings); prefer length/host-only metadata if URL logging is ever needed for debugging.
5. URL query values with sensitive keys should be masked in `urls[].normalized` display helpers if shown—but `raw` may still be needed for analysis honesty. **MVP:** return `raw` as submitted; UI warns users before sharing screenshots.

## 10. Contract tests

- Backend: schema tests for valid/invalid payloads.
- Frontend: type compile + client unit test with mocked fetch.
- Golden fixture: one recorded JSON response committed under `samples/` for demo/docs (synthetic content only).

## 11. Non-goals

- GraphQL
- WebSockets
- Auth headers
- Webhook callbacks
- Batch investigation endpoints
