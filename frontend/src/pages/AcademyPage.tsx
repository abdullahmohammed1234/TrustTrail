import { Link } from "react-router-dom";
import { SafetyResources } from "../components/academy/SafetyResources";
import { SiteShell } from "../components/layout/SiteShell";
import { useAcademy } from "../context/AcademyContext";
import {
  ACADEMY_CATEGORIES,
  ACADEMY_CHALLENGES,
} from "../lib/academy/challenges";

export function AcademyPage() {
  const {
    completedCount,
    totalChallenges,
    correctIndicators,
    relevantIndicators,
    topicsExplored,
    isCompleted,
  } = useAcademy();

  const firstIncomplete =
    ACADEMY_CHALLENGES.find((c) => !isCompleted(c.id)) ?? ACADEMY_CHALLENGES[0];

  return (
    <SiteShell>
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <section className="max-w-3xl animate-fade-up">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald">
            TrustTrail Academy
          </p>
          <h1 className="mt-3 font-display text-4xl font-extrabold leading-tight text-ink">
            Learn to recognize the threat before it happens.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-mist">
            Practice spotting suspicious cues in synthetic student scenarios, then compare your
            judgment with TrustTrail’s real heuristic investigation engine — without storing your
            progress or claiming confirmed malice.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to={`/academy/challenge/${firstIncomplete.id}`}
              className="rounded-full bg-emerald px-5 py-2.5 text-sm font-bold text-obsidian hover:bg-emerald-dim"
            >
              {completedCount > 0 ? "Continue learning" : "Begin first challenge"}
            </Link>
            <a
              href="#safety-heading"
              className="rounded-full border border-line px-5 py-2.5 text-sm font-semibold text-mist hover:text-ink"
            >
              Student safety guide
            </a>
          </div>
          <p className="mt-4 text-xs text-mist">
            Session-only progress — resets when you reload the page. No accounts, no database, no
            localStorage.
          </p>
        </section>

        <section className="mt-10 grid gap-4 sm:grid-cols-3" aria-label="Session progress">
          <div className="rounded-xl border border-line bg-charcoal/40 px-4 py-4">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-mist">
              Challenges completed
            </p>
            <p className="mt-2 font-display text-3xl font-extrabold tabular-nums text-ink">
              {completedCount}
              <span className="text-base text-mist"> / {totalChallenges}</span>
            </p>
          </div>
          <div className="rounded-xl border border-line bg-charcoal/40 px-4 py-4">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-mist">
              Indicators spotted
            </p>
            <p className="mt-2 font-display text-3xl font-extrabold tabular-nums text-ink">
              {correctIndicators}
              <span className="text-base text-mist">
                {relevantIndicators > 0 ? ` / ${relevantIndicators}` : ""}
              </span>
            </p>
          </div>
          <div className="rounded-xl border border-line bg-charcoal/40 px-4 py-4">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-mist">
              Topics explored
            </p>
            <p className="mt-2 font-display text-3xl font-extrabold tabular-nums text-ink">
              {topicsExplored.length}
              <span className="text-base text-mist"> / {ACADEMY_CATEGORIES.length}</span>
            </p>
          </div>
        </section>

        <section className="mt-14" aria-labelledby="categories-heading">
          <h2 id="categories-heading" className="font-display text-2xl font-bold text-ink">
            Learning categories
          </h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {ACADEMY_CATEGORIES.map((cat) => (
              <li key={cat.id} className="border-l-2 border-emerald/50 pl-4">
                <h3 className="font-semibold text-ink">{cat.label}</h3>
                <p className="mt-1 text-sm text-mist">{cat.summary}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-14" aria-labelledby="challenges-heading">
          <h2 id="challenges-heading" className="font-display text-2xl font-bold text-ink">
            Interactive challenges
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-mist">
            Each challenge ends with a live call to the TrustTrail investigation API using the same
            synthetic message — findings are never fabricated in the UI.
          </p>
          <ul className="mt-6 grid gap-4 lg:grid-cols-2">
            {ACADEMY_CHALLENGES.map((challenge, idx) => {
              const done = isCompleted(challenge.id);
              return (
                <li key={challenge.id} className="rounded-xl border border-line bg-charcoal/40 p-5">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-mist">
                    Challenge {idx + 1}
                    {done ? " · completed this session" : ""}
                  </p>
                  <h3 className="mt-2 font-display text-xl font-bold text-ink">{challenge.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-mist">{challenge.blurb}</p>
                  <p className="mt-2 text-xs text-mist">
                    {challenge.categoryLabel} · {challenge.difficulty}
                  </p>
                  <Link
                    to={`/academy/challenge/${challenge.id}`}
                    className="mt-4 inline-flex rounded-full border border-line px-4 py-2 text-sm font-semibold text-mist hover:border-emerald/40 hover:text-ink"
                  >
                    {done ? "Review challenge" : "Start challenge"}
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        <div className="mt-16">
          <SafetyResources />
        </div>
      </div>
    </SiteShell>
  );
}
