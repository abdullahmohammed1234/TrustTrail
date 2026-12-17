import { useEffect, useId, useMemo, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { investigate } from "../api/client";
import { ApiClientError } from "../api/types";
import type { InvestigationResponse } from "../api/types";
import { EngineAnalysisPanel } from "../components/academy/EngineAnalysisPanel";
import { SiteShell } from "../components/layout/SiteShell";
import { useAcademy } from "../context/AcademyContext";
import {
  ACADEMY_CHALLENGES,
  getChallenge,
  suspiciousIndicatorIds,
} from "../lib/academy/challenges";

export function AcademyChallengePage() {
  const { challengeId = "" } = useParams();
  const challenge = getChallenge(challengeId);
  const { recordAttempt, exploreTopic, getAttempt } = useAcademy();
  const formId = useId();

  const [selected, setSelected] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [engineLoading, setEngineLoading] = useState(false);
  const [engineError, setEngineError] = useState<string | null>(null);
  const [report, setReport] = useState<InvestigationResponse | null>(null);

  useEffect(() => {
    if (!challenge) return;
    exploreTopic(challenge.category);
  }, [challenge, exploreTopic]);

  useEffect(() => {
    if (!challenge) return;
    const existing = getAttempt(challenge.id);
    setSelected(existing?.selectedIds ?? []);
    setSubmitted(Boolean(existing));
    setEngineLoading(false);
    setEngineError(null);
    setReport(null);

    if (!existing) return;

    let cancelled = false;
    setEngineLoading(true);
    investigate({
      mode: "message",
      message: challenge.message,
      channel: challenge.channel,
    })
      .then((result) => {
        if (!cancelled) setReport(result);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        if (err instanceof ApiClientError) setEngineError(err.message);
        else setEngineError("The investigation service could not be reached.");
      })
      .finally(() => {
        if (!cancelled) setEngineLoading(false);
      });

    return () => {
      cancelled = true;
    };
    // Re-run only when the route challenge changes — not on every progress update.
    // eslint-disable-next-line react-hooks/exhaustive-deps -- intentional challengeId boundary
  }, [challengeId]);

  const relevantIds = useMemo(
    () => (challenge ? suspiciousIndicatorIds(challenge) : []),
    [challenge],
  );

  if (!challenge) {
    return <Navigate to="/academy" replace />;
  }

  const challengeIndex = ACADEMY_CHALLENGES.findIndex((c) => c.id === challenge.id);
  const nextChallenge = ACADEMY_CHALLENGES[challengeIndex + 1];

  function toggle(id: string) {
    if (submitted) return;
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }

  async function handleSubmit() {
    if (submitted || selected.length === 0) return;

    const correctCount = relevantIds.filter((id) => selected.includes(id)).length;
    recordAttempt({
      challengeId: challenge!.id,
      selectedIds: selected,
      correctCount,
      relevantCount: relevantIds.length,
    });
    setSubmitted(true);

    setEngineLoading(true);
    setEngineError(null);
    setReport(null);
    try {
      const result = await investigate({
        mode: "message",
        message: challenge!.message,
        channel: challenge!.channel,
      });
      setReport(result);
    } catch (err) {
      if (err instanceof ApiClientError) {
        setEngineError(err.message);
      } else {
        setEngineError("The investigation service could not be reached.");
      }
    } finally {
      setEngineLoading(false);
    }
  }

  const missed = relevantIds.filter((id) => !selected.includes(id));
  const falseAlarms = selected.filter((id) => !relevantIds.includes(id));

  return (
    <SiteShell>
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-12">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald">
          Challenge {challengeIndex + 1} of {ACADEMY_CHALLENGES.length}
        </p>
        <h1 className="mt-2 font-display text-3xl font-extrabold text-ink">{challenge.title}</h1>
        <p className="mt-2 text-sm text-mist">{challenge.blurb}</p>
        <p className="mt-1 text-xs text-mist">
          Category: {challenge.categoryLabel} · Channel: {challenge.channel}
        </p>

        <section className="mt-8" aria-labelledby="message-heading">
          <h2 id="message-heading" className="text-sm font-semibold text-ink">
            Synthetic message
          </h2>
          <pre className="mt-2 whitespace-pre-wrap rounded-xl border border-line bg-obsidian/70 p-4 font-mono text-xs leading-relaxed text-mist sm:text-sm">
            {challenge.message}
          </pre>
          <p className="mt-2 text-xs text-mist">
            Synthetic educational content — not a real person’s message.
          </p>
        </section>

        <form
          className="mt-8"
          onSubmit={(e) => {
            e.preventDefault();
            void handleSubmit();
          }}
          aria-describedby={`${formId}-hint`}
        >
          <fieldset disabled={submitted}>
            <legend className="font-display text-xl font-bold text-ink">
              Which details look suspicious?
            </legend>
            <p id={`${formId}-hint`} className="mt-2 text-sm text-mist">
              Select every indicator you think applies. Some options are distractors.
            </p>
            <ul className="mt-4 space-y-2">
              {challenge.indicators.map((ind) => {
                const checked = selected.includes(ind.id);
                return (
                  <li key={ind.id}>
                    <label
                      className={`flex cursor-pointer items-start gap-3 rounded-xl border px-3 py-3 text-sm transition ${
                        checked
                          ? "border-emerald/50 bg-emerald/10"
                          : "border-line bg-charcoal/40 hover:border-line"
                      } ${submitted ? "cursor-default" : ""}`}
                    >
                      <input
                        type="checkbox"
                        className="mt-1"
                        checked={checked}
                        onChange={() => toggle(ind.id)}
                        disabled={submitted}
                      />
                      <span className="text-ink">{ind.label}</span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </fieldset>

          {!submitted ? (
            <button
              type="submit"
              disabled={selected.length === 0}
              className="mt-5 rounded-full bg-emerald px-5 py-2.5 text-sm font-bold text-obsidian hover:bg-emerald-dim disabled:cursor-not-allowed disabled:opacity-50"
            >
              Check my answers
            </button>
          ) : null}
        </form>

        {submitted ? (
          <div className="mt-10 space-y-6 animate-fade-up">
            <section
              aria-labelledby="feedback-heading"
              className="rounded-xl border border-line bg-charcoal/40 p-4 sm:p-5"
            >
              <h2 id="feedback-heading" className="font-display text-xl font-bold text-ink">
                Feedback
              </h2>
              <p className="mt-2 text-sm text-mist">
                You spotted {relevantIds.filter((id) => selected.includes(id)).length} of{" "}
                {relevantIds.length} key suspicious indicators.
              </p>

              <div className="mt-4 space-y-3">
                {challenge.indicators
                  .filter((i) => i.suspicious || selected.includes(i.id))
                  .map((ind) => {
                    const chosen = selected.includes(ind.id);
                    let status = "";
                    if (ind.suspicious && chosen) status = "Correctly identified";
                    else if (ind.suspicious && !chosen) status = "Missed";
                    else if (!ind.suspicious && chosen) status = "Not a strong indicator";
                    return (
                      <div key={ind.id} className="rounded-lg border border-line/80 px-3 py-2">
                        <p className="text-sm font-semibold text-ink">{ind.label}</p>
                        <p className="mt-0.5 text-xs font-medium text-emerald">{status}</p>
                        <p className="mt-1 text-sm text-mist">{ind.explanation}</p>
                      </div>
                    );
                  })}
              </div>

              {missed.length === 0 && falseAlarms.length === 0 ? (
                <p className="mt-4 text-sm text-emerald">Strong read — you covered the key cues.</p>
              ) : (
                <p className="mt-4 text-sm text-mist">
                  Learning goal: notice pressure, secret requests, and unsafe payment or link
                  patterns — not every formal-sounding phrase.
                </p>
              )}
            </section>

            <section className="rounded-xl border border-line bg-obsidian/40 p-4 sm:p-5">
              <h2 className="font-display text-lg font-bold text-ink">{challenge.techniqueTitle}</h2>
              <p className="mt-2 text-sm leading-relaxed text-mist">
                {challenge.techniqueExplanation}
              </p>
              <h3 className="mt-4 text-xs font-semibold uppercase tracking-[0.14em] text-emerald">
                Practical next step
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-mist">{challenge.recommendation}</p>
            </section>

            <section className="rounded-xl border border-line bg-charcoal/30 p-4 text-sm text-mist">
              <h2 className="font-display text-base font-bold text-ink">
                Two different signals
              </h2>
              <ul className="mt-2 list-disc space-y-1 pl-5">
                <li>
                  <strong className="text-ink">Your quiz answers</strong> are pedagogical — written
                  for teaching, including distractors.
                </li>
                <li>
                  <strong className="text-ink">Engine findings</strong> below come from the live
                  Flask API only. They are related but not interchangeable.
                </li>
              </ul>
            </section>

            <EngineAnalysisPanel
              loading={engineLoading}
              error={engineError}
              report={report}
            />

            <div className="flex flex-wrap gap-3">
              {nextChallenge ? (
                <Link
                  to={`/academy/challenge/${nextChallenge.id}`}
                  className="rounded-full bg-emerald px-5 py-2.5 text-sm font-bold text-obsidian hover:bg-emerald-dim"
                >
                  Next challenge
                </Link>
              ) : (
                <Link
                  to="/academy"
                  className="rounded-full bg-emerald px-5 py-2.5 text-sm font-bold text-obsidian hover:bg-emerald-dim"
                >
                  Back to Academy
                </Link>
              )}
              <Link
                to="/investigate"
                className="rounded-full border border-line px-5 py-2.5 text-sm font-semibold text-mist hover:text-ink"
              >
                Investigate a similar message
              </Link>
            </div>
          </div>
        ) : null}
      </div>
    </SiteShell>
  );
}
