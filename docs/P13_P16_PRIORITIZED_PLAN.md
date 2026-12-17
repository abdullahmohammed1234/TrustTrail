# P13–P16 Prioritized Plan

**Baseline HEAD:** `e3e1f03207f8f63302ba4415a67f1b8469c0b915` (`main`, clean)

| Phase | Effort | Judging impact | Risk | Depends on | Verification |
|---|---:|---|---|---|---|
| **P13** Evidence-to-Impact + Signal Comparison clarity + originality narrative | 90–120 min | **Highest** (creativity, originality) | Low–med (frontend only) | Frozen API findings | Vitest + report/Academy UI |
| **P14** Learning objectives, session recap, evaluation plan | 60–75 min | High (education, impact) | Low | Academy data | Vitest Academy |
| **P15** Narrative, DEMO_SCRIPT, HACKATHON_SUBMISSION, screenshots | 45–60 min | High (presentation) | Low | P13 UI stable | Playwright capture |
| **P16** Full regression + audits + final verification doc | 40–50 min | High (implementation quality) | Low | All above | Full suites |

**Order:** P13 → P14 → P15 → P16. Stop feature work if P13 is incomplete.

**Defer if time-critical:** deep tool comparison research; axe install; pytest major bump.
