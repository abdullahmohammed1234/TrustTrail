import { Link } from "react-router-dom";
import type { CloseoutSummary } from "../../lib/actionCenter";

interface BeforeYouActProps {
  closeout: CloseoutSummary;
}

export function BeforeYouAct({ closeout }: BeforeYouActProps) {
  return (
    <section
      className="panel border-line bg-charcoal/50 p-4 sm:p-5"
      aria-labelledby="before-act-heading"
    >
      <h2 id="before-act-heading" className="font-display text-lg font-bold text-ink">
        Before you act
      </h2>
      <p className="mt-1 text-xs text-mist">
        Compact closeout from this investigation — not a second risk score or verdict.
      </p>
      <dl className="mt-4 space-y-3 text-sm">
        <div>
          <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-mist">
            Most important finding
          </dt>
          <dd className="mt-1 text-ink">
            {closeout.topFindingTitle ?? "No rule hits — still verify if something feels wrong."}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-mist">
            Safest immediate action
          </dt>
          <dd className="mt-1 text-ink">{closeout.safestAction}</dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-mist">
            Verify independently
          </dt>
          <dd className="mt-1 text-mist">{closeout.verifyIndependently}</dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-mist">
            Related learning
          </dt>
          <dd className="mt-1">
            <Link to={closeout.learning.href} className="font-semibold text-emerald hover:underline">
              {closeout.learning.label}
            </Link>
            <span className="mt-1 block text-mist">{closeout.learning.reason}</span>
          </dd>
        </div>
      </dl>
    </section>
  );
}
