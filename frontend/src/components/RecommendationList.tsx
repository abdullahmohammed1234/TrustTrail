import type { Recommendation } from "../api/types";

interface RecommendationListProps {
  recommendations: Recommendation[];
}

export function RecommendationList({ recommendations }: RecommendationListProps) {
  if (recommendations.length === 0) return null;

  return (
    <section className="panel p-4 sm:p-5" aria-label="Recommended actions">
      <h3 className="font-display text-lg font-bold text-ink">Recommended actions</h3>
      <ol className="mt-3 space-y-2">
        {recommendations.map((rec, index) => (
          <li key={rec.id} className="flex gap-3 text-sm leading-relaxed text-mist">
            <span className="font-mono text-emerald">{String(index + 1).padStart(2, "0")}</span>
            <span>{rec.text}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
