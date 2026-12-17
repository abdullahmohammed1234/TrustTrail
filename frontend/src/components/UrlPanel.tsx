import type { UrlAnalysis } from "../api/types";

interface UrlPanelProps {
  urls: UrlAnalysis[];
}

export function UrlPanel({ urls }: UrlPanelProps) {
  if (urls.length === 0) return null;

  return (
    <section className="panel p-4 sm:p-5" aria-label="URL structural analysis">
      <h3 className="font-display text-lg font-bold text-ink">URL structural analysis</h3>
      <p className="mt-1 text-sm text-mist">
        Parsed locally without visiting or fetching the destination. Flags are heuristics, not
        reputation verdicts.
      </p>
      <ul className="mt-4 space-y-3">
        {urls.map((u, i) => (
          <li key={`${u.raw}-${i}`} className="rounded-xl border border-line bg-obsidian/40 p-4">
            <p className="font-mono text-sm break-all text-ink">{u.raw}</p>
            <dl className="mt-3 grid gap-2 text-xs text-mist sm:grid-cols-2">
              <div>
                <dt className="uppercase tracking-wide">Scheme</dt>
                <dd className="font-mono text-ink">{u.scheme ?? "—"}</dd>
              </div>
              <div>
                <dt className="uppercase tracking-wide">Host</dt>
                <dd className="font-mono text-ink break-all">{u.host ?? "—"}</dd>
              </div>
              <div>
                <dt className="uppercase tracking-wide">Registrable domain</dt>
                <dd className="font-mono text-ink break-all">{u.registrableDomain ?? "—"}</dd>
              </div>
              <div>
                <dt className="uppercase tracking-wide">Path</dt>
                <dd className="font-mono text-ink break-all">{u.path || "—"}</dd>
              </div>
            </dl>
            {u.flags.length > 0 ? (
              <div className="mt-3 flex flex-wrap gap-2">
                {u.flags.map((flag) => (
                  <span
                    key={flag}
                    className="rounded-full border border-amber/40 bg-amber/10 px-2 py-0.5 font-mono text-[10px] text-amber"
                  >
                    {flag}
                  </span>
                ))}
              </div>
            ) : null}
            {u.findings.length > 0 ? (
              <p className="mt-3 text-xs text-mist">
                {u.findings.length} URL-linked finding
                {u.findings.length === 1 ? "" : "s"} (also listed above).
              </p>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  );
}
