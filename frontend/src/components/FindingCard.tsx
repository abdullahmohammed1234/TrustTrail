import { useId, useState } from "react";
import type { Finding } from "../api/types";
import { categoryLabel, severityClass, severityLabel } from "../lib/severity";

interface FindingCardProps {
  finding: Finding;
  defaultOpen?: boolean;
  compact?: boolean;
}

export function FindingCard({ finding, defaultOpen = false, compact = false }: FindingCardProps) {
  const panelId = useId();
  // Initialize from prop; remount with a new key when defaultOpen intent changes.
  const [open, setOpen] = useState(() => defaultOpen);

  return (
    <article className="rounded-xl border border-line bg-obsidian/40">
      <button
        type="button"
        className="flex w-full items-start justify-between gap-3 px-4 py-3 text-left"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
      >
        <div className="min-w-0">
          <h3 className="font-semibold text-ink">{finding.title}</h3>
          <p className="mt-1 font-mono text-[11px] text-mist">
            {finding.ruleId} · {categoryLabel(finding.category)}
          </p>
          {!compact ? (
            <p className="mt-2 line-clamp-2 text-sm text-mist">{finding.explanation}</p>
          ) : null}
        </div>
        <div className="flex shrink-0 flex-col items-end gap-2">
          <span
            className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${severityClass(finding.severityHint)}`}
          >
            {severityLabel(finding.severityHint)}
          </span>
          <span className="text-xs text-mist" aria-hidden>
            {open ? "Hide" : "Details"}
          </span>
        </div>
      </button>

      {open ? (
        <div id={panelId} className="border-t border-line px-4 py-3">
          <p className="text-sm leading-relaxed text-mist">{finding.explanation}</p>
          <p className="mt-3 text-xs font-semibold uppercase tracking-[0.14em] text-mist">
            Evidence
          </p>
          <div className="mt-2 space-y-2">
            {finding.evidence.map((ev, idx) => (
              <div
                key={`${finding.id}-ev-${idx}`}
                className="rounded-lg border border-line/80 bg-charcoal/60 px-3 py-2"
              >
                <p className="break-words font-mono text-xs text-emerald">“{ev.quote}”</p>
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
        </div>
      ) : null}
    </article>
  );
}
