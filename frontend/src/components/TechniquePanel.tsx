import type { TechniqueInfo } from "../api/types";

interface TechniquePanelProps {
  techniques: TechniqueInfo[];
}

export function TechniquePanel({ techniques }: TechniquePanelProps) {
  if (techniques.length === 0) return null;

  return (
    <section className="panel p-4 sm:p-5" aria-label="Educational technique explanations">
      <h3 className="font-display text-lg font-bold text-ink">Techniques explained</h3>
      <p className="mt-1 text-sm text-mist">
        Short educational notes for patterns observed in this investigation.
      </p>
      <ul className="mt-4 space-y-3">
        {techniques.map((t) => (
          <li key={t.key} className="rounded-xl border border-line bg-obsidian/40 p-4">
            <h4 className="font-semibold text-ink">{t.title}</h4>
            <p className="mt-2 text-sm leading-relaxed text-mist">{t.summary}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
