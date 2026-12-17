import type { EvidenceImpactTrailModel } from "../../lib/evidenceImpactTrail";
import { categoryLabel } from "../../lib/severity";

interface EvidenceImpactTrailProps {
  model: EvidenceImpactTrailModel;
}

export function EvidenceImpactTrail({ model }: EvidenceImpactTrailProps) {
  return (
    <section
      className="space-y-4"
      aria-labelledby="impact-trail-heading"
      data-testid="evidence-impact-trail"
    >
      <div className="panel border-emerald/30 p-4 sm:p-5">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald">
          Evidence-to-Impact Trail
        </p>
        <h2 id="impact-trail-heading" className="mt-2 font-display text-2xl font-bold text-ink">
          From observed signal to safer response
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-mist">
          Each trail starts from an <strong className="font-semibold text-ink">observed finding</strong>{" "}
          returned by the investigation API. Technique and student impact are{" "}
          <strong className="font-semibold text-ink">educational interpretations</strong> — not proof
          of an attack, compromise, or guaranteed harm.
        </p>
      </div>

      {model.emptyReason ? (
        <div
          className="rounded-xl border border-line bg-charcoal/40 px-4 py-4 text-sm text-mist"
          role="status"
        >
          {model.emptyReason}
        </div>
      ) : (
        <ol className="space-y-4">
          {model.steps.map((step, index) => (
            <li
              key={step.id}
              className="panel overflow-hidden"
            >
              <div className="border-b border-line/80 bg-obsidian/50 px-4 py-3 sm:px-5">
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-emerald">
                  Trail {String(index + 1).padStart(2, "0")} · {categoryLabel(step.category)}
                </p>
                <h3 className="mt-1 font-display text-lg font-bold text-ink">
                  Observed signal
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-mist">{step.observedSignal}</p>
                {step.evidenceQuote ? (
                  <p className="mt-2 font-mono text-xs text-emerald">“{step.evidenceQuote}”</p>
                ) : null}
              </div>

              <div className="grid gap-0 sm:grid-cols-3">
                <div className="border-b border-line/70 px-4 py-3 sm:border-b-0 sm:border-r sm:px-5">
                  <h4 className="text-[10px] font-semibold uppercase tracking-[0.14em] text-mist">
                    Possible manipulation
                  </h4>
                  <p className="mt-2 text-sm leading-relaxed text-ink">{step.possibleTechnique}</p>
                  <p className="mt-2 text-[11px] text-mist">Interpretation — not confirmed intent.</p>
                </div>
                <div className="border-b border-line/70 px-4 py-3 sm:border-b-0 sm:border-r sm:px-5">
                  <h4 className="text-[10px] font-semibold uppercase tracking-[0.14em] text-mist">
                    Potential student impact
                  </h4>
                  <p className="mt-2 text-sm leading-relaxed text-ink">
                    {step.possibleStudentImpact}
                  </p>
                  <p className="mt-2 text-[11px] text-mist">Possible outcome — not a prediction.</p>
                </div>
                <div className="px-4 py-3 sm:px-5">
                  <h4 className="text-[10px] font-semibold uppercase tracking-[0.14em] text-emerald">
                    Safer response
                  </h4>
                  <p className="mt-2 text-sm leading-relaxed text-ink">{step.safeResponse}</p>
                </div>
              </div>
            </li>
          ))}
        </ol>
      )}

      <p className="text-xs leading-relaxed text-mist">
        The Act tab lists practical checklist steps. This trail explains{" "}
        <em>why</em> those steps matter for the signals observed here.
      </p>
    </section>
  );
}
