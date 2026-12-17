import { useMemo, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { SiteShell } from "../components/layout/SiteShell";
import { useInvestigation } from "../context/InvestigationContext";
import { useSimulator } from "../context/SimulatorContext";
import { investigate } from "../api/client";
import { buildEvidenceImpactTrail } from "../lib/evidenceImpactTrail";
import { buildManipulationMap } from "../lib/manipulationMap";
import { getSimulatorScenario } from "../lib/academy/simulatorScenarios";
import type { SimulatorChoice } from "../lib/academy/simulatorScenarios";
import { EvidenceImpactTrail } from "../components/report/EvidenceImpactTrail";
import { ManipulationMap } from "../components/report/ManipulationMap";

export function SimulatorScenarioPage() {
  const { scenarioId } = useParams();
  const scenario = scenarioId ? getSimulatorScenario(scenarioId) : undefined;
  const { recordDecision } = useSimulator();
  const { setInvestigationResult } = useInvestigation();

  const [stageId, setStageId] = useState(scenario?.stages[0]?.id ?? "");
  const [selected, setSelected] = useState<SimulatorChoice | null>(null);
  const [pathChoices, setPathChoices] = useState<SimulatorChoice[]>([]);
  const [finished, setFinished] = useState(false);
  const [engineBusy, setEngineBusy] = useState(false);
  const [engineError, setEngineError] = useState<string | null>(null);
  const [showEngine, setShowEngine] = useState(false);

  const stage = scenario?.stages.find((s) => s.id === stageId);

  const [liveTrail, setLiveTrail] = useState<ReturnType<typeof buildEvidenceImpactTrail> | null>(
    null,
  );
  const mapModel = useMemo(
    () => (liveTrail ? buildManipulationMap(liveTrail) : null),
    [liveTrail],
  );

  if (!scenario) {
    return <Navigate to="/academy/simulator" replace />;
  }

  function onChoose(choice: SimulatorChoice) {
    if (selected || !scenario || !stage) return;
    setSelected(choice);
    const completes = choice.nextStageId === null;
    recordDecision({
      scenarioId: scenario.id,
      category: scenario.category,
      stageId: stage.id,
      choiceId: choice.id,
      safety: choice.safety,
      completesScenario: completes,
    });
    setPathChoices((prev) => [...prev, choice]);
    // Do not flip to the summary until the learner has read terminal feedback.
  }

  function continueNext() {
    if (!selected) return;
    if (selected.nextStageId) {
      setStageId(selected.nextStageId);
      setSelected(null);
      return;
    }
    setFinished(true);
  }

  function restartScenario() {
    if (!scenario) return;
    setStageId(scenario.stages[0]?.id ?? "");
    setSelected(null);
    setPathChoices([]);
    setFinished(false);
    setEngineBusy(false);
    setEngineError(null);
    setShowEngine(false);
    setLiveTrail(null);
  }

  async function runLiveInvestigation() {
    const active = scenario;
    if (!active) return;
    setEngineBusy(true);
    setEngineError(null);
    try {
      const report = await investigate({
        mode: "message",
        message: active.fullMessage,
        channel: active.channel,
      });
      setInvestigationResult(report, {
        mode: "message",
        message: active.fullMessage,
        channel: active.channel,
      });
      const nextTrail = buildEvidenceImpactTrail(report);
      setLiveTrail(nextTrail);
      setShowEngine(true);
    } catch (err) {
      setEngineError(
        err instanceof Error ? err.message : "Investigation failed. Is the local API running?",
      );
      setShowEngine(true);
    } finally {
      setEngineBusy(false);
    }
  }

  const safetyClass =
    selected?.safety === "safe"
      ? "border-emerald/40 bg-emerald/10"
      : selected?.safety === "risky"
        ? "border-amber/40 bg-amber/10"
        : "border-red/40 bg-red/10";

  return (
    <SiteShell>
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald">
          Student Safety Simulator
        </p>
        <h1 className="mt-2 font-display text-3xl font-extrabold text-ink sm:text-4xl">
          {scenario.title}
        </h1>
        <p className="mt-2 text-sm text-mist">{scenario.categoryLabel}</p>
        <p className="mt-3 text-sm leading-relaxed text-mist">
          Educational decisions only. A “correct” pedagogical answer does not prove a real message
          is malicious — and a missed cue does not prove it is safe.
        </p>

        {!finished && stage ? (
          <section className="panel mt-8 space-y-4 p-5" aria-labelledby="sim-stage-heading">
            <h2 id="sim-stage-heading" className="font-display text-xl font-bold text-ink">
              Situation
            </h2>
            <p className="text-sm leading-relaxed text-mist">{stage.situation}</p>
            <blockquote className="rounded-xl border border-line bg-obsidian/50 px-4 py-3 text-sm text-ink">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-mist">
                Communication
              </p>
              <p className="mt-2 whitespace-pre-wrap leading-relaxed">{stage.communication}</p>
            </blockquote>
            <p className="font-medium text-ink">{stage.prompt}</p>

            {!selected ? (
              <ul className="space-y-2" aria-label="Decision choices">
                {stage.choices.map((choice) => (
                  <li key={choice.id}>
                    <button
                      type="button"
                      className="w-full break-words rounded-xl border border-line bg-charcoal/40 px-4 py-3 text-left text-sm text-ink transition hover:border-emerald/50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald"
                      onClick={() => onChoose(choice)}
                    >
                      {choice.label}
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <div className={`rounded-xl border px-4 py-4 ${safetyClass}`} role="status">
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-mist">
                  Feedback · {selected.safety}
                </p>
                <p className="mt-2 font-display text-lg font-bold text-ink">{selected.feedback}</p>
                <dl className="mt-4 space-y-3 text-sm">
                  <div>
                    <dt className="text-[10px] font-semibold uppercase tracking-wide text-mist">
                      Why this is {selected.safety}
                    </dt>
                    <dd className="mt-1 text-ink">{selected.whySafeOrUnsafe}</dd>
                  </div>
                  <div>
                    <dt className="text-[10px] font-semibold uppercase tracking-wide text-mist">
                      Supporting evidence in the scenario
                    </dt>
                    <dd className="mt-1">
                      <ul className="list-disc space-y-1 pl-5 text-mist">
                        {selected.supportingEvidence.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[10px] font-semibold uppercase tracking-wide text-mist">
                      Potential consequences
                    </dt>
                    <dd className="mt-1 text-ink">{selected.potentialConsequences}</dd>
                  </div>
                  <div>
                    <dt className="text-[10px] font-semibold uppercase tracking-wide text-emerald">
                      Recommended protective action
                    </dt>
                    <dd className="mt-1 text-ink">{selected.recommendedAction}</dd>
                  </div>
                  <div>
                    <dt className="text-[10px] font-semibold uppercase tracking-wide text-mist">
                      Learning summary
                    </dt>
                    <dd className="mt-1 text-ink">{selected.learningSummary}</dd>
                  </div>
                </dl>

                <button type="button" className="btn-primary mt-5" onClick={continueNext}>
                  {selected.nextStageId
                    ? "Continue to next decision"
                    : "See scenario summary"}
                </button>
              </div>
            )}
          </section>
        ) : null}

        {finished ? (
          <section className="panel mt-8 space-y-4 p-5" aria-labelledby="sim-complete-heading">
            <h2 id="sim-complete-heading" className="font-display text-xl font-bold text-ink">
              Scenario complete
            </h2>
            <p className="text-sm text-mist">
              You made {pathChoices.length} decision
              {pathChoices.length === 1 ? "" : "s"} this run (
              {pathChoices.filter((c) => c.safety === "safe").length} marked safer by the teaching
              key).
            </p>
            <ol className="space-y-2 text-sm text-mist">
              {pathChoices.map((c, i) => (
                <li key={`${c.id}-${i}`}>
                  <span className="font-semibold text-ink">{i + 1}.</span> {c.label}{" "}
                  <span className="text-xs uppercase tracking-wide">({c.safety})</span>
                </li>
              ))}
            </ol>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                className="btn-primary"
                disabled={engineBusy}
                onClick={() => void runLiveInvestigation()}
              >
                {engineBusy ? "Running live investigation…" : "Investigate this message with TrustTrail"}
              </button>
              <button type="button" className="btn-secondary" onClick={restartScenario}>
                Retry this scenario
              </button>
              {scenario.relatedChallengeId ? (
                <Link
                  to={`/academy/challenge/${scenario.relatedChallengeId}`}
                  className="btn-secondary"
                >
                  Related Academy challenge
                </Link>
              ) : null}
              <Link to="/academy/simulator" className="btn-secondary">
                All simulator scenarios
              </Link>
            </div>

            {engineError ? (
              <p className="rounded-xl border border-red/40 bg-red/10 px-4 py-3 text-sm text-ink" role="alert">
                {engineError}
              </p>
            ) : null}

            {showEngine && liveTrail ? (
              <div className="space-y-6 pt-4">
                <p className="text-xs text-mist">
                  Live heuristic findings below are separate from the pedagogical answer key above.
                  Absence of findings is not a safety guarantee.
                </p>
                <ManipulationMap model={mapModel!} />
                <EvidenceImpactTrail model={liveTrail} />
                <Link to="/report" className="btn-secondary inline-flex">
                  Open full investigation report
                </Link>
              </div>
            ) : null}
          </section>
        ) : null}

        <p className="mt-8 text-xs text-mist">
          <Link to="/academy/simulator" className="text-emerald hover:underline">
            ← Simulator hub
          </Link>
        </p>
      </div>
    </SiteShell>
  );
}
