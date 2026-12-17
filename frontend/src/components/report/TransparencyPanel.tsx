import type { InvestigationResponse } from "../../api/types";
import { ENGINE_CAPABILITIES, ENGINE_LIMITATIONS } from "../../lib/actionCenter";
import { categoryLabel, severityClass, severityLabel } from "../../lib/severity";

interface TransparencyPanelProps {
  report: InvestigationResponse;
}

export function TransparencyPanel({ report }: TransparencyPanelProps) {
  const categories = [...new Set(report.findings.map((f) => f.category))];

  return (
    <section className="space-y-4" aria-labelledby="transparency-heading">
      <div className="panel p-4 sm:p-5">
        <h2 id="transparency-heading" className="font-display text-xl font-bold text-ink">
          Detection Transparency Center
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-mist">
          TrustTrail is a deterministic heuristic investigator. Not every capability below runs as a
          separate “check” for every input — rules fire only when matching evidence is present.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <section className="panel p-4" aria-labelledby="checked-heading">
          <h3 id="checked-heading" className="font-semibold text-ink">
            What can be checked
          </h3>
          <ul className="mt-3 space-y-2 text-sm text-mist">
            {ENGINE_CAPABILITIES.map((item) => (
              <li key={item} className="border-l border-line pl-3">
                {item}
              </li>
            ))}
          </ul>
        </section>

        <section className="panel p-4" aria-labelledby="found-heading">
          <h3 id="found-heading" className="font-semibold text-ink">
            What was found here
          </h3>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span
              className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase ${severityClass(report.severity)}`}
            >
              {severityLabel(report.severity)}
            </span>
            <span className="font-mono text-xs text-mist">score {report.riskScore}/100</span>
          </div>
          {report.findings.length === 0 ? (
            <p className="mt-3 text-sm text-mist">
              No rule hits. That is not a safety guarantee.
            </p>
          ) : (
            <ul className="mt-3 space-y-2 text-sm text-mist">
              {report.findings.slice(0, 8).map((f) => (
                <li key={f.id}>
                  <span className="font-medium text-ink">{f.title}</span>
                  <span className="mt-0.5 block text-xs text-mist">
                    {categoryLabel(f.category)}
                    {f.evidence[0]?.quote ? ` · “${f.evidence[0].quote}”` : ""}
                  </span>
                </li>
              ))}
            </ul>
          )}
          {categories.length > 0 ? (
            <p className="mt-3 text-xs text-mist">
              Categories: {categories.map(categoryLabel).join(", ")}
            </p>
          ) : null}
        </section>

        <section className="panel border-amber/25 p-4" aria-labelledby="limits-heading">
          <h3 id="limits-heading" className="font-semibold text-ink">
            What cannot be verified
          </h3>
          <ul className="mt-3 space-y-2 text-sm text-mist">
            {ENGINE_LIMITATIONS.map((item) => (
              <li key={item} className="border-l border-amber/40 pl-3">
                {item}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </section>
  );
}
