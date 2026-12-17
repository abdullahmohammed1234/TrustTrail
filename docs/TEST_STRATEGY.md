# TrustTrail — Test Strategy

**Phase:** P0  
**Principle:** Do not claim a feature works without automated or documented manual verification.

---

## 1. Objectives

1. Prove detection rules are deterministic and evidence-backed.
2. Prove API validation and contract stability.
3. Prove frontend mapping/rendering logic for highlights and errors.
4. Prove privacy/security invariants that can be tested (no fetch, no echo of message body).
5. Keep the suite fast enough for tight hackathon iteration.

## 2. Test pyramid

```
        ┌──────────────┐
        │ Playwright   │  optional, time-permitting smoke
        │ (1–3 flows)  │
        └──────┬───────┘
               │
        ┌──────┴───────┐
        │ Integration  │  Flask test client investigate flows
        │              │
        └──────┬───────┘
               │
        ┌──────┴──────────────────────┐
        │ Unit: rules, scoring, URL   │
        │ parse, highlight mapper     │
        └─────────────────────────────┘
```

Priority order under time pressure: **unit detection → API integration → frontend unit → Playwright**.

## 3. Backend (Pytest)

### 3.1 Layout (planned)

```
backend/tests/
  test_health.py
  test_investigate_validation.py
  test_investigate_fixtures.py
  detection/
    test_urgency_rules.py
    test_credential_rules.py
    test_payment_rules.py
    test_url_structure.py
    test_lookalike.py
    test_scoring.py
    test_extract_urls.py
    test_no_network.py
```

### 3.2 Must-have cases

| Area | Cases |
|---|---|
| Validation | missing message; empty message; oversize; bad mode; `javascript:` URL; `mode=url` without url |
| Health | 200 + status ok |
| Fixtures | benign → info/low; suspicious → high; critical combo → high/critical |
| Evidence | finding includes quote that appears in input; spans in-bounds as Unicode code points |
| Offsets | reject/omit invalid spans: `start<0`, `end>len`, `start>=end`, non-integer; never return out-of-range highlights |
| Unicode fixtures | emoji, accented Latin, mixed-language (see §3.3) — spans align with intended substrings via code-point indices |
| Scoring | category caps applied; synergy bonus at most once; score ∈ [0,100] |
| URL | ip host flagged; userinfo flagged; lookalike triggers on known fixture host |
| Privacy | response JSON does not contain full raw message field echo; log/trace helpers never receive message body |
| Network invariant | monkeypatch/block socket or assert no `requests`/`urllib` urlopen in engine path |

### 3.3 Fixture policy

- Store sample texts in `samples/` and import in tests.
- Use **synthetic** content only (no real victim data).
- Lock expected severity bands; prefer exact scores where stable.

**Unicode / offset fixtures (required):**

| Fixture (planned) | Purpose |
|---|---|
| `samples/unicode_emoji_urgency.txt` | Emoji before a matched phrase (e.g. `🚨` / astral chars) so UTF-16 length ≠ code-point length; assert highlight `[start,end)` extracts the exact ASCII/Latin phrase via code-point slicing |
| `samples/unicode_accented_credentials.txt` | Accented characters (e.g. `vérification`, `contraseña`, `naïve`) adjacent to credential/urgency hits; offsets remain correct |
| `samples/unicode_mixed_language.txt` | Mixed-script message (e.g. English + Spanish or English + CJK) containing at least one rule hit; evidence quote equals code-point slice |

Also include a **unit** test that injects a deliberately invalid span into the serializer/sanitizer path and asserts it is omitted from the response (no 500, no message body in any raised error string).

### 3.4 Commands

```bash
cd backend
python -m pytest -q
```

## 4. Frontend (Vitest)

### 4.1 Must-have cases

| Area | Cases |
|---|---|
| Highlight mapper | ASCII spans produce correct segments; empty highlights; overlapping spans merge/order safely |
| Code-point → UTF-16 | emoji / astral fixtures: API code-point offsets convert to correct JS `substring` ranges; accented + mixed-language fixtures round-trip |
| Safe reject | out-of-range or inverted offsets after conversion are skipped (no throw) |
| API client | maps 400 error envelope; maps network failure; parses happy-path JSON |
| Risk/severity display helpers | band labels; color class mapping |
| Input guards | client-side max length enforcement |

### 4.2 Component testing (time permitting)

- Form disables submit while loading  
- Privacy notice present  
- FindingCard renders evidence quote  

### 4.3 Commands

```bash
cd frontend
npm test
```

## 5. End-to-end (Playwright — optional)

Only if P4 has ≥45 minutes spare.

| Smoke | Steps |
|---|---|
| Message investigation | load app → paste fixture → investigate → see severity + ≥1 finding |
| URL investigation | paste URL → see URL panel flags |
| Validation | submit empty → see error, no crash |

Do not block deployment on Playwright.

## 6. Manual verification checklist

Run before marking a phase complete and before submission:

- [ ] Benign sample produces calm UI language  
- [ ] Suspicious sample shows highlights aligned with visible phrases  
- [ ] Critical sample shows recommendations + techniques  
- [ ] Privacy copy visible near submit  
- [ ] Disclaimer visible on report  
- [ ] Mobile width 375px usable  
- [ ] Production `/api/health` OK  
- [ ] Production investigate from deployed frontend OK  
- [ ] Browser console free of CORS errors  

## 7. Acceptance criteria traceability

| Product AC | Verification |
|---|---|
| Message investigation works | pytest fixture + manual E2E |
| URL investigation works | pytest + manual |
| Indicator language | manual copy review checklist |
| Evidence visible | unit evidence tests + UI manual |
| Privacy statement | manual + optional DOM test |
| Demo fixtures stable | `test_investigate_fixtures.py` |
| Publicly reachable | manual production smoke |

## 8. Definition of “phase complete”

A phase is complete only when:

1. Its acceptance criteria in `IMPLEMENTATION_PLAN.md` are met, **and**
2. Relevant automated tests pass, **and**
3. Limitations are documented in the phase report.

Failing or skipped critical tests ⇒ phase **not** complete.

## 9. What we will not fake

- Do not mark detection “accurate” without fixture proof.
- Do not claim Playwright coverage if not run.
- Do not claim “no data storage” without confirming architecture has no DB/writes of payloads.
- Do not claim live threat intel.

## 10. Minimal CI (time permitting)

If minutes remain in P4/P5:

- GitHub Actions or host-native: `pytest` + `vitest` on push  
- Else: documented local commands in README are sufficient for hackathon
