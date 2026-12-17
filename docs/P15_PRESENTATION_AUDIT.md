# P15 — Presentation and Creative Design Audit

## Product narrative (30-second pitch)

TrustTrail helps **university students** investigate suspicious campus-targeted messages with **evidence they can see**, connect signals to **possible impact and safer responses**, practice recognition in **Academy Signal Comparison**, and does so **without storing messages** or claiming confirmed malice.

Journey communicated:
**Landing → Investigate → Understand Evidence → Evidence-to-Impact → Act → Learn.**

## Visual changes this cycle
- Landing journey rail updated to include Impact.
- Impact trail UI: stacked on mobile, three-column interpretation on larger screens.
- Shared button system retained from P11.

## Screenshots
Curated captures should be regenerated with:
```powershell
.\Start-Demo.ps1
cd frontend
npx playwright test e2e/responsive-p12.spec.ts
```
Artifacts land in `docs/p12-screenshots/` (gitignored). Prefer 1440 and 390 frames of: landing, investigate, report evidence, Impact, Act, Transparency, Signal Comparison.

Screenshot-diff CI is **not** claimed.

## Demo script / submission
See updated `docs/DEMO_SCRIPT.md` and `docs/HACKATHON_SUBMISSION.md`.
