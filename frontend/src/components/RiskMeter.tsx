import type { RiskBreakdown, Severity } from "../api/types";
import { severityClass, severityLabel } from "../lib/severity";

interface RiskMeterProps {
  severity: Severity;
  riskScore: number;
  breakdown: RiskBreakdown;
}

export function RiskMeter({ severity, riskScore, breakdown }: RiskMeterProps) {
  const width = Math.max(0, Math.min(100, riskScore));

  return (
    <section className="panel p-4 sm:p-5" aria-label="Heuristic risk assessment">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-lg font-bold text-ink">Heuristic risk score</h3>
          <p className="mt-1 max-w-xl text-sm text-mist">
            This score is a transparent weighted sum of structural and textual indicators — not a
            probability, and not confirmation that content is malicious or safe.
          </p>
        </div>
        <div
          className={`rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-wide ${severityClass(severity)}`}
        >
          {severityLabel(severity)}
        </div>
      </div>

      <div className="mt-5 flex items-end gap-4">
        <div className="font-display text-5xl font-extrabold tabular-nums text-ink">{riskScore}</div>
        <div className="pb-2 text-sm text-mist">/ 100</div>
      </div>

      <div
        className="mt-4 h-2 overflow-hidden rounded-full bg-slate-panel"
        role="meter"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={riskScore}
        aria-label="Heuristic risk score"
      >
        <div
          className="h-full rounded-full bg-gradient-to-r from-emerald via-amber to-red transition-[width] duration-500 ease-out"
          style={{ width: `${width}%` }}
        />
      </div>

      {breakdown.contributions.length > 0 ? (
        <div className="mt-5">
          <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-mist">
            Score contributions
          </h4>
          <ul className="mt-2 space-y-1.5">
            {breakdown.contributions.map((c) => (
              <li
                key={`${c.findingId}-${c.ruleId}`}
                className="flex items-center justify-between gap-3 font-mono text-xs text-ink/90"
              >
                <span className="truncate text-mist">{c.ruleId}</span>
                <span className="tabular-nums text-emerald">+{c.points}</span>
              </li>
            ))}
          </ul>
          {breakdown.capsApplied.length > 0 ? (
            <p className="mt-3 font-mono text-[11px] text-mist">
              Caps: {breakdown.capsApplied.join(", ")}
            </p>
          ) : null}
        </div>
      ) : (
        <p className="mt-4 text-sm text-mist">No weighted contributions for this submission.</p>
      )}
    </section>
  );
}
