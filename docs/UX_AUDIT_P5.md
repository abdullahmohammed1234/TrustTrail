# TrustTrail — P5 UX / Engineering Audit

## Findings

### UX
- Single view stacks form + entire report; successful investigations produce excessive vertical length.
- All findings, URL details, score contributions, and techniques render at once with no progressive disclosure.
- Empty results panel on desktop wastes focus before investigation.

### Visual design
- Hero branding is strong but oversized relative to the primary task.
- Repeated panel/card chrome reduces hierarchy.
- Report sections compete equally; overview signal is diluted.

### Components / state
- No router; navigation is scroll-based.
- Investigation state lives only in `App`, so there is no clear workspace vs report boundary.
- Result cannot be revisited as a dedicated page without re-running analysis.

### Accessibility / responsive
- Focus and live regions exist; long linear report is still difficult on narrow viewports.
- No tablist/accordion patterns for report sections.
- Touch targets are mostly adequate; dense evidence lists remain heavy on mobile.

### Performance
- Acceptable for current payload sizes.
- Full report mount on every success is unnecessary work when only overview is needed first.

### Backend / detection
- API contract, Unicode offsets, scoring, CORS, and rate limiting are sound for this redesign.
- No detection-weight changes required for UX work.
- Minor prior IP registrable-domain fix already applied.

## Target architecture

- Routes: `/` investigation workspace, `/report` focused report.
- In-memory React context holds latest result + analyzed input (no localStorage/sessionStorage).
- Report uses tabs: Overview, Evidence, Recommendations, Learn, Technical.
- Findings use expandable details.
- Backend untouched except if a concrete defect is found.
