import { Link } from "react-router-dom";
import { SiteShell } from "../components/layout/SiteShell";
import { useSimulator } from "../context/SimulatorContext";
import { ACADEMY_CATEGORIES } from "../lib/academy/challenges";
import { SIMULATOR_SCENARIOS } from "../lib/academy/simulatorScenarios";

export function SimulatorPage() {
  const {
    scenariosAttempted,
    scenariosCompleted,
    totalScenarios,
    decisionsMade,
    safeDecisions,
    areasNeedingReview,
    getProgress,
    resetSession,
  } = useSimulator();

  const firstIncomplete =
    SIMULATOR_SCENARIOS.find((s) => !getProgress(s.id)?.completed) ?? SIMULATOR_SCENARIOS[0];

  const reviewLabels = areasNeedingReview.map(
    (id) => ACADEMY_CATEGORIES.find((c) => c.id === id)?.label ?? id,
  );

  return (
    <SiteShell>
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <section className="max-w-3xl animate-fade-up">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald">
            Student Safety Simulator
          </p>
          <h1 className="mt-3 font-display text-4xl font-extrabold leading-tight text-ink">
            Practice the decision before the damage.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-mist">
            Work through realistic student situations with branching choices. Feedback explains
            manipulation, consequences, and safer actions — without revealing the best answer first.
            Pedagogical correctness is separate from live engine findings.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to={`/academy/simulator/${firstIncomplete.id}`} className="btn-primary">
              {scenariosCompleted > 0 ? "Continue simulator" : "Start first scenario"}
            </Link>
            <Link to="/academy" className="btn-secondary">
              Back to Academy
            </Link>
          </div>
          <p className="mt-4 text-xs text-mist">
            Session-only progress — resets on reload. No accounts, database, or localStorage.
          </p>
        </section>

        <section className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Simulator progress">
          <div className="rounded-xl border border-line bg-charcoal/40 px-4 py-4">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-mist">
              Scenarios attempted
            </p>
            <p className="mt-2 font-display text-3xl font-extrabold tabular-nums text-ink">
              {scenariosAttempted}
              <span className="text-base text-mist"> / {totalScenarios}</span>
            </p>
          </div>
          <div className="rounded-xl border border-line bg-charcoal/40 px-4 py-4">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-mist">
              Completed
            </p>
            <p className="mt-2 font-display text-3xl font-extrabold tabular-nums text-ink">
              {scenariosCompleted}
            </p>
          </div>
          <div className="rounded-xl border border-line bg-charcoal/40 px-4 py-4">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-mist">
              Safer decisions
            </p>
            <p className="mt-2 font-display text-3xl font-extrabold tabular-nums text-ink">
              {safeDecisions}
              <span className="text-base text-mist">
                {decisionsMade > 0 ? ` / ${decisionsMade}` : ""}
              </span>
            </p>
          </div>
          <div className="rounded-xl border border-line bg-charcoal/40 px-4 py-4">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-mist">
              Areas to review
            </p>
            <p className="mt-2 text-sm leading-relaxed text-ink">
              {reviewLabels.length > 0 ? reviewLabels.join(", ") : "None yet this session"}
            </p>
          </div>
        </section>

        {scenariosAttempted > 0 ? (
          <div className="mt-4">
            <button type="button" className="btn-secondary !px-4 !py-2 text-sm" onClick={resetSession}>
              Reset simulator session
            </button>
          </div>
        ) : null}

        <section className="mt-14" aria-labelledby="sim-scenarios-heading">
          <h2 id="sim-scenarios-heading" className="font-display text-2xl font-bold text-ink">
            Scenarios
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-mist">
            Each scenario has multiple decision stages. Correct answers stay hidden until you choose.
          </p>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2">
            {SIMULATOR_SCENARIOS.map((scenario) => {
              const prog = getProgress(scenario.id);
              return (
                <li key={scenario.id} className="panel flex flex-col p-5">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-emerald">
                    {scenario.categoryLabel}
                  </p>
                  <h3 className="mt-2 font-display text-xl font-bold text-ink">{scenario.title}</h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-mist">{scenario.blurb}</p>
                  <p className="mt-3 text-xs text-mist">
                    {prog?.completed
                      ? `Completed · ${prog.safeCount} safer / ${prog.decisions.length} decisions`
                      : prog
                        ? `In progress · ${prog.decisions.length} decision(s)`
                        : `${scenario.stages.length} decision stages`}
                  </p>
                  <Link
                    to={`/academy/simulator/${scenario.id}`}
                    className="btn-primary mt-4 inline-flex justify-center"
                  >
                    {prog?.completed ? "Replay scenario" : prog ? "Resume" : "Enter scenario"}
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </SiteShell>
  );
}
