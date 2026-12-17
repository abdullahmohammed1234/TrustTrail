import type { InvestigationResponse } from "../../api/types";
import type { AcademyChallenge } from "../../lib/academy/challenges";
import { buildSignalComparison } from "../../lib/academy/signalComparison";
import { categoryLabel, severityClass, severityLabel } from "../../lib/severity";

interface SignalComparisonProps {
  challenge: AcademyChallenge;
  selectedIds: string[];
  report: InvestigationResponse | null;
  engineLoading: boolean;
  engineError: string | null;
}

function statusLabel(status: "correct" | "missed" | "distractor"): string {
  switch (status) {
    case "correct":
      return "Spotted";
    case "missed":
      return "Missed";
    case "distractor":
      return "Distractor";
  }
}

function statusClass(status: "correct" | "missed" | "distractor"): string {
  switch (status) {
    case "correct":
      return "border-emerald/40 text-emerald";
    case "missed":
      return "border-amber/40 text-amber";
    case "distractor":
      return "border-line text-mist";
  }
}

export function SignalComparison({
  challenge,
  selectedIds,
  report,
  engineLoading,
  engineError,
}: SignalComparisonProps) {
  const comparison = buildSignalComparison(challenge, selectedIds, report);

  return (
    <section
      className="space-y-4"
      aria-labelledby="signal-comparison-heading"
      data-testid="signal-comparison"
    >
      <div className="panel border-emerald/30 p-4 sm:p-5">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald">
          TrustTrail Signal Comparison
        </p>
        <h2
          id="signal-comparison-heading"
          className="mt-2 font-display text-2xl font-bold text-ink"
        >
          See what you noticed. Understand what the evidence revealed.
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-mist">
          Left: pedagogical answer key (includes distractors). Right: live{" "}
          <code className="text-ink">/api/investigate</code> findings. They are related — not the
          same thing, and neither validates the other.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section
          className="panel p-4 sm:p-5"
          aria-labelledby="you-noticed-heading"
        >
          <h3 id="you-noticed-heading" className="font-display text-lg font-bold text-ink">
            What you noticed
          </h3>
          <p className="mt-1 text-xs text-mist">
            Correct {comparison.summary.correct} · Missed {comparison.summary.missed} · Distractors{" "}
            {comparison.summary.distractors}
          </p>
          <ul className="mt-4 space-y-2">
            {comparison.learnerRows.map((row) => (
              <li
                key={row.indicator.id}
                className="rounded-lg border border-line/80 bg-obsidian/40 px-3 py-2"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <p className="text-sm font-semibold text-ink">{row.indicator.label}</p>
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${statusClass(row.status)}`}
                  >
                    {statusLabel(row.status)}
                  </span>
                </div>
                <p className="mt-1 text-sm text-mist">{row.indicator.explanation}</p>
                {row.overlapsEngine ? (
                  <p className="mt-2 text-[11px] text-emerald">
                    Related engine category also present (informational overlap — not a grade).
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
        </section>

        <section
          className="panel p-4 sm:p-5"
          aria-labelledby="engine-noticed-heading"
        >
          <h3 id="engine-noticed-heading" className="font-display text-lg font-bold text-ink">
            What TrustTrail detected
          </h3>
          {engineLoading ? (
            <p className="mt-3 text-sm text-mist" role="status">
              Running live heuristic analysis…
            </p>
          ) : null}
          {engineError ? (
            <div
              className="mt-3 rounded-lg border border-amber/40 bg-amber/10 px-3 py-3 text-sm text-amber"
              role="alert"
            >
              <p className="font-semibold">Engine analysis unavailable</p>
              <p className="mt-1">{engineError}</p>
              <p className="mt-2 text-mist">
                Educational feedback on the left still applies. Comparison cannot invent engine
                findings.
              </p>
            </div>
          ) : null}
          {!engineLoading && !engineError && report ? (
            <>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase ${severityClass(report.severity)}`}
                >
                  {severityLabel(report.severity)}
                </span>
                <span className="font-mono text-xs text-mist">
                  heuristic score {report.riskScore}/100
                </span>
              </div>
              {comparison.engineRows.length === 0 ? (
                <p className="mt-3 text-sm text-mist">
                  The API returned no findings for this synthetic message.
                </p>
              ) : (
                <ul className="mt-4 space-y-2">
                  {comparison.engineRows.map((row) => (
                    <li
                      key={row.finding.id}
                      className="rounded-lg border border-line/80 bg-obsidian/40 px-3 py-2"
                    >
                      <p className="text-sm font-semibold text-ink">{row.finding.title}</p>
                      <p className="mt-0.5 font-mono text-[10px] text-mist">
                        {categoryLabel(row.finding.category)} · {row.finding.ruleId}
                      </p>
                      <p className="mt-1 text-sm text-mist">{row.finding.explanation}</p>
                      {row.finding.evidence[0]?.quote ? (
                        <p className="mt-2 font-mono text-xs text-emerald">
                          “{row.finding.evidence[0].quote}”
                        </p>
                      ) : null}
                      {row.relatedIndicatorLabels.length > 0 ? (
                        <p className="mt-2 text-[11px] text-mist">
                          May relate to quiz cues: {row.relatedIndicatorLabels.join("; ")}
                        </p>
                      ) : (
                        <p className="mt-2 text-[11px] text-mist">
                          No mapped quiz cue for this category — engine-only signal.
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </>
          ) : null}
        </section>
      </div>

      <p className="rounded-xl border border-line bg-charcoal/40 px-4 py-3 text-sm leading-relaxed text-mist">
        {comparison.learningBlurb}
      </p>
    </section>
  );
}
