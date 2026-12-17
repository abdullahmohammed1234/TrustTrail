# TrustTrail — Deployment Notes (P3)

## Backend environment

| Variable | Purpose | Production guidance |
|---|---|---|
| `TRUSTTRAIL_ENV` / `FLASK_ENV` | `development` \| `production` \| `test` | Use `production` |
| `CORS_ORIGINS` | Comma-separated frontend origins | **Required** in production; no `*` |
| `MAX_MESSAGE_CHARS` | Message length cap | Default 8000 |
| `MAX_URL_CHARS` | URL length cap | Default 2048 |
| `MAX_CONTENT_LENGTH` | Raw body bytes | Default 65536 |
| `RATE_LIMIT_PER_MINUTE` | Investigate budget per client key | Default 60 |
| `RATE_LIMIT_ENABLED` | Toggle limiter | Default true |
| `TRUST_PROXY_HEADERS` | Use `X-Forwarded-For` for client key | Enable only behind trusted reverse proxy |

## Rate limiting model

In-memory sliding window in the API process. **Not multi-worker strong.** Prefer:

```bash
gunicorn -w 1 -b 0.0.0.0:5000 wsgi:app
```

for the hackathon demo, or document that N workers ≈ N× budget.

## Frontend environment

| Variable | Purpose |
|---|---|
| `VITE_API_BASE_URL` | Public API origin (no trailing slash) |

See `frontend/.env.example`.
