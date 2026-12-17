# P19 — Student usability and impact evaluation

**Status:** Protocol prepared; **no participant sessions conducted** in this sprint.  
**Date prepared:** 2026-12-17  
**Rule:** Do not invent results, quotes, learning gains, or prevention claims.

## Purpose

Assess whether students can:

1. Recognize suspicious indicators in a short message.
2. Explain why a message is suspicious (in their own words).
3. Name a plausible manipulation technique.
4. Choose a safer response.
5. Understand that a low-risk / few-finding result is **not** a safety guarantee.

Secondary usability goals: whether they can complete Investigate → Report → Impact Trail / Manipulation Map, and/or one Simulator scenario, without facilitator rescue.

## Method (planned)

| Element | Plan |
|---|---|
| Participants | ~5–10 willing students (campus peers), voluntary |
| Consent | Verbal informed consent; no grades tied to participation; optional to stop anytime |
| PII | Collect only a first-name-or-alias + year-in-school if volunteered; no emails stored in repo |
| Design | Short pre/post with **equivalent but different** scenarios (A then B, or counterbalanced) |
| Duration | ~20–25 minutes |
| Recording | Notes only unless explicit permission for audio; no covert recording |

### Pre assessment (Scenario A — scholarship-style)

Show a synthetic scholarship fee message (not previously used in the session). Ask:

1. Is anything suspicious? (Y/N + free text)
2. Which cues matter? (open list)
3. What technique might this be? (open / short options)
4. Safest next action? (choose among pay / send ID / verify officially / ignore forever)
5. If a tool showed “low risk,” would that mean the message is safe? (Y/N + why)

### Intervention (facilitated product walkthrough)

- Complete **one** Academy challenge **or** one Simulator scenario.
- Optionally investigate the same synthetic message and open **Impact Trail / Manipulation Map**.

### Post assessment (Scenario B — internship or account lockout)

Different wording, same skill targets as pre. Score with a simple rubric (0–2 per item): cue recognition, explanation quality, technique label, safer action, low-risk literacy.

### Usability observations (checklist)

- Completes workflow without help? Y/N
- Confusion points (free text)
- Most useful explanation (free text)
- Hardest control (free text)
- Identifies recommended next action? Y/N

## Number of participants

**0** — recruitment not completed in this sprint.

## Scenario design materials

Use synthetic fixtures already in-repo:

- Scholarship: `EXAMPLE_SCENARIOS` id `scholarship-fee` / Simulator `sim-scholarship-fee`
- Internship: `internship-bank` / `sim-internship-pay`
- Account: `account-suspend` / `sim-account-suspend`

Do **not** use live student inboxes.

## Actual results

**None collected.** No scores, quotes, or completion rates are claimed.

## Limitations

- Without participants, this document is a **protocol only**.
- Even with 5–10 students, results would be informal — not statistically significant, not proof of real-world scam prevention, and not generalizable.

## Qualitative observations

**N/A** — no sessions run.

## Improvement opportunities (from protocol design, not user data)

- Keep Simulator feedback visible after choice (implemented).
- Keep Impact / Manipulation Map language distinguishing observed vs interpretation (implemented).
- Future: run the protocol above and append a dated results section **only** with real data and permission.

## Ethics reminder

Obtain permission before quoting participants. Avoid unnecessary personal information. Do not publish identifiable data in the repository.
