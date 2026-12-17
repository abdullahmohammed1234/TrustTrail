import type { InvestigationResponse } from "../../api/types";
import { severityClass, severityLabel } from "../../lib/severity";

interface EngineAnalysisPanelProps {
  loading: boolean;
  error: string | null;
  report: InvestigationResponse | null;
}

export function EngineAnalysisPanel({ loading, error, report }: EngineAnalysisPanelProps) {
  return (
    <section
      aria-labelledby="engine-heading"
      className="rounded-xl border border-line bg-obsidian/50 p-4 sm:p-5"
    >
      <h2 id="engine-heading" className="font-display text-lg font-bold text-ink">
        What TrustTrail’s detection engine found
      </h2>
      <p className="mt-1 text-sm text-mist">
        Live analysis of this synthetic message via <code className="text-ink">/api/investigate</code>
        . Indicators only — not confirmation of malice.
      </p>

      {loading ? (
        <p className="mt-4 text-sm text-mist" role="status">
          Running deterministic analysis…
        </p>
      ) : null}

      {error ? (
        <div className="mt-4 rounded-lg border border-amber/40 bg-amber/10 px-3 py-3 text-sm text-amber" role="alert">
          <p className="font-semibold">Engine analysis unavailable</p>
          <p className="mt-1">{error}</p>
          <p className="mt-2 text-mist">
            Educational feedback above still applies. Start the Flask API and retry analysis when
            ready.
          </p>
        </div>
      ) : null}

      {!loading && !error && report ? (
        <div className="mt-4 space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-mist">
                Heuristic risk score
              </p>
              <p className="mt-1 font-display text-3xl font-extrabold tabular-nums text-ink">
                {report.riskScore}
                <span className="text-base font-semibold text-mist"> / 100</span>
              </p>
            </div>
            <span
              className={`rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-wide ${severityClass(report.severity)}`}
            >
              {severityLabel(report.severity)}
            </span>
          </div>
          <p className="text-sm leading-relaxed text-mist">{report.summary}</p>
          <ul className="space-y-2">
            {report.findings.slice(0, 6).map((f) => (
              <li
                key={f.id}
                className="rounded-lg border border-line/80 bg-charcoal/50 px-3 py-2 text-sm"
              >
                <p className="font-semibold text-ink">{f.title}</p>
                <p className="mt-1 text-mist">{f.explanation}</p>
                {f.evidence[0]?.quote ? (
                  <p className="mt-2 font-mono text-xs text-emerald">“{f.evidence[0].quote}”</p>
                ) : null}
              </li>
            ))}
          </ul>
          {report.findings.length === 0 ? (
            <p className="text-sm text-mist">No heuristic findings were returned for this message.</p>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
