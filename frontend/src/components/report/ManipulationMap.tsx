import type { ManipulationMapModel } from "../../lib/manipulationMap";
import { categoryLabel } from "../../lib/severity";

interface ManipulationMapProps {
  model: ManipulationMapModel;
}

export function ManipulationMap({ model }: ManipulationMapProps) {
  return (
    <section
      className="space-y-4"
      aria-labelledby="manipulation-map-heading"
      data-testid="manipulation-map"
    >
      <div className="panel border-emerald/30 p-4 sm:p-5">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald">
          TrustTrail Manipulation Map
        </p>
        <h2 id="manipulation-map-heading" className="mt-2 font-display text-2xl font-bold text-ink">
          How signals relate to tactics, impact, and action
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-mist">
          Built only from the Evidence-to-Impact Trail for this investigation. Multiple observed
          findings may support one possible technique; one technique may map to several potential
          consequences and protective actions. Interpretations are educational — not proof of
          malice or guaranteed harm.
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
        <>
          <div className="space-y-5">
            {model.techniques.map((cluster, index) => {
              const evidence = model.evidence.filter((e) => e.techniqueKey === cluster.key);
              const consequences = model.consequences.filter(
                (c) => c.techniqueKey === cluster.key,
              );
              const actions = model.actions.filter((a) => a.techniqueKey === cluster.key);

              return (
                <article
                  key={cluster.key}
                  className="panel overflow-hidden"
                  aria-labelledby={`map-cluster-${index}`}
                >
                  <div className="border-b border-line/80 bg-obsidian/50 px-4 py-3 sm:px-5">
                    <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-emerald">
                      Relationship cluster {String(index + 1).padStart(2, "0")} ·{" "}
                      {categoryLabel(cluster.category)}
                    </p>
                    <h3
                      id={`map-cluster-${index}`}
                      className="mt-1 font-display text-lg font-bold text-ink"
                    >
                      Possible technique
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-mist">{cluster.technique}</p>
                    <p className="mt-2 text-[11px] text-mist">
                      Interpretation — supported by {evidence.length} observed signal
                      {evidence.length === 1 ? "" : "s"}.
                    </p>
                  </div>

                  <div className="grid gap-0 lg:grid-cols-3">
                    <div className="border-b border-line/70 px-4 py-3 lg:border-b-0 lg:border-r sm:px-5">
                      <h4 className="text-[10px] font-semibold uppercase tracking-[0.14em] text-emerald">
                        Observed evidence ({evidence.length})
                      </h4>
                      <ul className="mt-2 space-y-2">
                        {evidence.map((ev) => (
                          <li
                            key={ev.id}
                            className="rounded-lg border border-line/80 bg-obsidian/40 px-3 py-2 text-sm text-mist"
                          >
                            <p>{ev.label}</p>
                            {ev.quote ? (
                              <p className="mt-1 font-mono text-xs text-emerald">“{ev.quote}”</p>
                            ) : null}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="border-b border-line/70 px-4 py-3 lg:border-b-0 lg:border-r sm:px-5">
                      <h4 className="text-[10px] font-semibold uppercase tracking-[0.14em] text-mist">
                        Potential consequences ({consequences.length})
                      </h4>
                      <ul className="mt-2 space-y-2">
                        {consequences.map((c) => (
                          <li
                            key={c.id}
                            className="rounded-lg border border-line/80 bg-obsidian/40 px-3 py-2 text-sm text-ink"
                          >
                            {c.text}
                            <p className="mt-1 text-[11px] text-mist">Hypothetical — not a prediction.</p>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="px-4 py-3 sm:px-5">
                      <h4 className="text-[10px] font-semibold uppercase tracking-[0.14em] text-emerald">
                        Protective actions ({actions.length})
                      </h4>
                      <ul className="mt-2 space-y-2">
                        {actions.map((a) => (
                          <li
                            key={a.id}
                            className="rounded-lg border border-emerald/25 bg-emerald/5 px-3 py-2 text-sm text-ink"
                          >
                            {a.text}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          <details className="panel p-4 sm:p-5">
            <summary className="cursor-pointer font-display text-base font-bold text-ink">
              Readable map summary (accessibility alternative)
            </summary>
            <p className="mt-3 text-sm leading-relaxed text-mist" data-testid="manipulation-map-readable">
              {model.readableSummary}
            </p>
            <p className="mt-2 text-xs text-mist">
              Relationship edges encoded: {model.edges.length} (evidence→technique, technique→impact,
              technique→action).
            </p>
          </details>
        </>
      )}
    </section>
  );
}
