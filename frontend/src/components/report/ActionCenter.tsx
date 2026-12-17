import { Link } from "react-router-dom";
import type { ActionCenterModel } from "../../lib/actionCenter";

interface ActionCenterProps {
  model: ActionCenterModel;
}

export function ActionCenter({ model }: ActionCenterProps) {
  return (
    <section className="space-y-4" aria-labelledby="action-center-heading">
      <div className="panel border-emerald/25 p-4 sm:p-5">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald">
          Action Center
        </p>
        <h2 id="action-center-heading" className="mt-2 font-display text-xl font-bold text-ink">
          Investigate → Understand → Act
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-mist">
          Practical next steps based on indicators in this result. These are safety suggestions —
          not confirmation that a sender is malicious or that an account is compromised.
        </p>
      </div>

      <ol className="space-y-3">
        {model.steps.map((step, index) => (
          <li key={step.id} className="panel p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <p className="font-mono text-xs text-emerald">
                {String(index + 1).padStart(2, "0")}
              </p>
              <span className="rounded-full border border-line px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-mist">
                {step.kind === "finding" ? "Finding-based" : "General safety"}
              </span>
            </div>
            <h3 className="mt-2 font-semibold text-ink">{step.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-mist">{step.detail}</p>
          </li>
        ))}
      </ol>

      <section className="panel p-4 sm:p-5" aria-labelledby="learn-next-heading">
        <h3 id="learn-next-heading" className="font-display text-lg font-bold text-ink">
          Learn & verify
        </h3>
        <p className="mt-2 text-sm text-mist">{model.learning.reason}</p>
        <Link
          to={model.learning.href}
          className="mt-4 inline-flex rounded-full bg-emerald px-4 py-2 text-sm font-bold text-obsidian hover:bg-emerald-dim"
        >
          {model.learning.label}
        </Link>
      </section>

      <section className="panel p-4 sm:p-5" aria-labelledby="checklist-heading">
        <h3 id="checklist-heading" className="font-display text-lg font-bold text-ink">
          Investigation checklist
        </h3>
        <p className="mt-1 text-xs text-mist">
          Completing this list does not make a message safe. It supports careful verification.
        </p>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-mist">
          {model.checklist.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ol>
      </section>
    </section>
  );
}
