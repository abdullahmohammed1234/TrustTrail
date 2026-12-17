import type { Finding } from "../api/types";
import { categoryLabel, severityClass, severityLabel } from "../lib/severity";

interface FindingCardProps {
  finding: Finding;
}

export function FindingCard({ finding }: FindingCardProps) {
  return (
    <article className="rounded-xl border border-line bg-obsidian/40 p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h4 className="font-semibold text-ink">{finding.title}</h4>
          <p className="mt-1 font-mono text-[11px] text-mist">
            {finding.ruleId} · {categoryLabel(finding.category)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <span
            className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${severityClass(finding.severityHint)}`}
          >
            {severityLabel(finding.severityHint)}
          </span>
          <span className="rounded-full border border-line px-2 py-0.5 text-[10px] uppercase tracking-wide text-mist">
            confidence {finding.confidence}
          </span>
        </div>
      </div>

      <p className="mt-3 text-sm leading-relaxed text-mist">{finding.explanation}</p>

      <div className="mt-3 space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-mist">Evidence</p>
        {finding.evidence.map((ev, idx) => (
          <div
            key={`${finding.id}-ev-${idx}`}
            className="rounded-lg border border-line/80 bg-charcoal/60 px-3 py-2"
          >
            <p className="font-mono text-xs text-emerald break-words">“{ev.quote}”</p>
            <p className="mt-1 font-mono text-[10px] text-mist">
              {ev.kind}
              {ev.source ? ` · ${ev.source}` : ""}
              {typeof ev.start === "number" && typeof ev.end === "number"
                ? ` · code points [${ev.start}, ${ev.end})`
                : ""}
              {ev.component ? ` · ${ev.component}` : ""}
              {ev.note ? ` · ${ev.note}` : ""}
            </p>
          </div>
        ))}
      </div>
    </article>
  );
}
