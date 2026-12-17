# TrustTrail — Detection Engine Design

**Phase:** P0  
**Goals:** Deterministic, modular, evidence-backed, independently testable.  
**Hard rules:** No URL fetching. No fabricated threat intel. Suspicious ≠ confirmed malicious.

---

## 1. Design philosophy

TrustTrail’s engine is a **transparent heuristic investigator**, not an oracle.

- Rules fire on observable properties of text and URL structure.
- Each match produces a **Finding** with **Evidence**.
- A **Scorer** aggregates weighted contributions into a 0–100 risk score and a severity band.
- Wording in summaries must use indicator language (“consistent with”, “suggests”, “elevated risk indicators”).

## 2. Core types

```text
EvidenceKind = "text_span" | "url_component" | "structural" | "pattern"

Evidence {
  kind: EvidenceKind
  source: "message" | "url" | "derived"
  start?: int          # inclusive Unicode code-point index (see binding below)
  end?: int            # exclusive Unicode code-point index
  urlIndex?: int       # index into urls[] when source is url
  component?: string   # e.g. "host", "query", "scheme"
  quote: string        # exact excerpt (bounded length)
  note?: string        # optional structural note
}

Finding {
  id: string                 # stable rule hit id, e.g. "urgency.deadline_hours"
  ruleId: string             # rule module id
  category: FindingCategory
  title: string
  severityHint: Severity     # local hint before global aggregation
  confidence: "low"|"medium"|"high"  # rule self-assessment, not ground truth
  explanation: string        # why this indicator matters
  technique: string          # educational technique family key
  evidence: Evidence[]
  weight: number             # contribution toward score before caps
}

FindingCategory =
  | "urgency"
  | "credential_harvest"
  | "payment_pressure"
  | "impersonation"
  | "suspicious_link"
  | "obfuscation"
  | "too_good_to_be_true"
  | "sensitive_data_request"
  | "other"

UrlAnalysis {
  raw: string
  normalized: string
  parseOk: boolean
  scheme?: string
  host?: string
  registrableDomain?: string  # best-effort eTLD+1
  path?: string
  queryKeys?: string[]
  flags: string[]             # e.g. "ip_host", "punycode", "userinfo_present"
  findings: Finding[]
}

RiskBreakdown {
  base: number
  contributions: { findingId: string, ruleId: string, points: number }[]
  capsApplied: string[]
  finalScore: number
}

InvestigationResult {
  severity: Severity
  riskScore: number
  breakdown: RiskBreakdown
  findings: Finding[]
  highlights: { start: number, end: number, findingId: string }[]
  urls: UrlAnalysis[]
  recommendations: { id: string, priority: number, text: string }[]
  techniques: { key: string, title: string, summary: string }[]
}
```

**Indexing decision (binding for implementation):**

- Wire value: `highlightEncoding: "unicode-codepoint"`.
- `start` / `end` are **Unicode code-point indices** into the analyzed (trimmed) message — equivalent to Python 3 `str` indices.
- Frontend **must** convert code-point offsets to JavaScript UTF-16 offsets before `substring` / DOM ranging (see `API_CONTRACT.md` §4.1).
- Invalid or out-of-range spans are **omitted**, never returned clamped to the wrong text.
- Tests must include emoji, accented, and mixed-language fixtures so surrogate-pair and non-ASCII indexing regressions are caught.

## 3. Pipeline

```
Input
  → Normalize (NFC optional; preserve original for offsets)
  → Extract URLs from text
  → Run TextRulePack (parallel-safe, pure functions)
  → Run UrlAnalyzer for each URL
  → Deduplicate overlapping findings (same ruleId + overlapping span)
  → Score
  → Map recommendations + technique blurbs
  → Emit InvestigationResult
```

All rule functions are **pure**: `(text, context) -> list[Finding]`.

## 4. Rule packs (MVP)

Prioritize student-relevant, high-signal patterns. Ship fewer rules with excellent tests over a noisy kitchen sink.

### 4.1 Text rules

| Rule ID | Signal | Evidence | Default weight |
|---|---|---|---|
| `urgency.act_now` | Phrases: “act now”, “immediately”, “within 24 hours”, “final notice” | text_span | 12 |
| `urgency.account_closure` | “account will be closed/suspended/locked” | text_span | 14 |
| `credential_harvest.login_request` | Asks for password, OTP, 2FA codes, SSN, student portal creds | text_span | 22 |
| `payment_pressure.gift_card` | Gift card / crypto / wire as payment | text_span | 24 |
| `payment_pressure.tuition_exception` | Urgent tuition/fees via unusual channel | text_span | 16 |
| `too_good.scholarship_guaranteed` | Guaranteed scholarship / prize / refund needing “verification” | text_span | 14 |
| `impersonation.authority` | Claims to be IT desk, financial aid, dean, campus police, payroll | text_span | 12 |
| `sensitive_data.request_id` | Requests full SSN, bank routing+account, driver’s license image | text_span | 20 |
| `obfuscation.spaced_words` | Character-spaced bait words (e.g. `p a s s w o r d`) | text_span | 10 |
| `obfuscation.homoglyph_hint` | Detected mixed-script runs in message (best-effort) | text_span | 8 |
| `suspicious_link.shortener_in_text` | Known shortener domains in text | text_span + url | 8 |
| `channel.mismatch_hint` | SMS/chat asking for portal password (uses optional channel) | structural | 6 |

Weights are starting points; tuned via fixture tests—not ML.

### 4.2 URL structural rules

| Rule ID | Signal | Evidence |
|---|---|---|
| `url.ip_literal_host` | Host is raw IPv4/IPv6 | url_component host |
| `url.userinfo` | `user:pass@host` present | url_component |
| `url.punycode_host` | `xn--` labels | url_component host |
| `url.suspicious_tld` | Small curated list (e.g. uncommon abuse-prone TLDs) — labeled heuristic | host |
| `url.lookalike_brand` | Levenshtein/skeleton match against small **campus-relevant** brand list (microsoft, google, financial-aid style portals, paypal, etc.) | host |
| `url.misleading_subdomain` | Brand token in subdomain but registrable domain differs | host |
| `url.excess_subdomains` | Unusually deep subdomain chain | host |
| `url.data_or_js_scheme` | Rejected at validation; if seen in text extract, flag | scheme |
| `url.shortener` | Bitly/t.co/tinyurl-style hosts (curated) | host |
| `url.at_symbol_confusion` | `@` tricks in display-like strings | quote |
| `url.hex_or_encoded_host` | Heavy percent-encoding in host/path used deceptively | path/host |

**Brand list policy:** small, documented, static allowlist for lookalike checks. Not a malware DB. UI must say “possible impersonation of X” not “confirmed phishing site”.

## 5. URL analysis (no fetch)

Using Python `urllib.parse`:

1. Parse scheme/netloc/path/query/fragment.
2. Reject or flag dangerous schemes.
3. IDNA-decode hosts where possible; flag failures.
4. Compute best-effort registrable domain (use a minimal public-suffix approach or conservative heuristic if full PSL is too heavy—prefer `tldextract` if dependency acceptable).
5. Extract query keys (not values) for display to avoid leaking secrets into UI unnecessarily—or mask values.
6. Emit `flags[]` + nested findings.

**Never** resolve DNS, follow redirects, or retrieve content.

## 6. Transparent risk calculation

### 6.1 Formula

```
raw = sum(points of unique finding contributions)
capped = min(raw, 100)
# Diminishing overlap: if >N findings in same category, apply category soft-cap
finalScore = apply_category_caps(capped)
severity = band(finalScore)
```

### 6.2 Severity bands

| Score | Severity | Meaning (copy guidance) |
|---|---|---|
| 0–14 | `info` | Little or no suspicious signal |
| 15–34 | `low` | Minor indicators; stay cautious |
| 35–59 | `medium` | Multiple or moderate indicators |
| 60–84 | `high` | Strong cluster of scam techniques |
| 85–100 | `critical` | Severe combination (e.g., credential + payment + impersonation) |

### 6.3 Category caps (example)

- Max **40** points from `urgency` alone.
- Max **45** from `suspicious_link` alone.
- Credential + payment combo may add a **synergy bonus** (+8) once—documented, deterministic.

### 6.4 Breakdown for UI

Always return `contributions[]` so the RiskMeter can show *why* the score moved. No hidden features.

### 6.5 What we refuse to claim

- “This URL is malicious.”
- “This sender is a criminal.”
- Any assertion based on data we did not observe in the submission.

## 7. Recommendations mapper

Map finding categories → ordered recommendations (dedupe by id):

| Trigger | Recommendation |
|---|---|
| credential_harvest | Do not enter passwords/OTPs from unexpected messages; use official bookmarks |
| payment_pressure | Verify payment instructions via official campus channel |
| suspicious_link | Do not click; navigate manually to known sites |
| impersonation | Contact the alleged office using a published phone/email |
| too_good_to_be_true | Treat unsolicited money/scholarship guarantees as high risk |
| any medium+ | Preserve the message; report to campus IT / fraud office |

## 8. Educational techniques catalog

Static content keyed by `technique`:

- `urgency_bait`
- `credential_harvesting`
- `payment_redirect`
- `brand_impersonation`
- `link_obfuscation`
- `too_good_to_be_true`

Each entry: title + 2–3 sentence student-friendly explanation + “what to do”.

## 9. Modularity & testing hooks

```
backend/app/detection/
  __init__.py
  types.py
  extract_urls.py
  text_rules/
    urgency.py
    credentials.py
    payment.py
    impersonation.py
    obfuscation.py
  url_rules/
    structure.py
    lookalike.py
  scoring.py
  recommendations.py
  techniques.py
  engine.py          # orchestrator
```

Each rule module exports `RULES: list[Rule]` where `Rule.match(text, ctx) -> list[Finding]`.

## 10. Fixture expectations (binding)

| Fixture | Expected severity band |
|---|---|
| Benign campus newsletter excerpt | `info` or `low` |
| Fake financial-aid portal SMS with shortener + urgency | `high` |
| Gift-card payment + password request + brand lookalike URL | `critical` or `high` |

Exact scores locked in tests with small tolerance (±5) only if synergy caps change; prefer exact.

## 11. Out of scope for engine

- ML classifiers
- Live blocklist lookups presented as authoritative
- Sandbox detonation
- Attachment analysis
- Email header forensics (unless pasted and trivially parsed—**not MVP**)

## 12. Ethics checklist

- [ ] Summary uses indicator language
- [ ] Disclaimer present on every response
- [ ] Evidence quotes truncated to safe length (e.g., ≤200 code points)
- [ ] Query parameter values masked in URL display when sensitive keys detected (`password`, `token`, `auth`)
- [ ] Message bodies never written to logs, exception traces, or monitoring payloads
