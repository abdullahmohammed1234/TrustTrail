import { SAFETY_TOPICS } from "../../lib/academy/safetyTopics";

export function SafetyResources() {
  return (
    <section aria-labelledby="safety-heading" className="space-y-4">
      <div>
        <h2 id="safety-heading" className="font-display text-2xl font-bold text-ink">
          Student digital safety
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-mist">
          Practical guidance for common campus-targeted scams. TrustTrail is an educational tool —
          not an official university help desk and not affiliated with any specific institution.
          Always verify sensitive requests through channels you already trust.
        </p>
      </div>

      <div className="space-y-3">
        {SAFETY_TOPICS.map((topic) => (
          <details
            key={topic.id}
            className="group rounded-xl border border-line bg-charcoal/40 open:bg-charcoal/60"
          >
            <summary className="cursor-pointer list-none px-4 py-3 font-semibold text-ink marker:content-none [&::-webkit-details-marker]:hidden">
              <span className="flex items-center justify-between gap-3">
                <span>{topic.title}</span>
                <span className="text-xs font-medium text-mist group-open:hidden">Show</span>
                <span className="hidden text-xs font-medium text-mist group-open:inline">Hide</span>
              </span>
            </summary>
            <div className="space-y-4 border-t border-line px-4 py-4 text-sm text-mist">
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-emerald">
                  Typical warning signs
                </h3>
                <ul className="mt-2 list-disc space-y-1 pl-5">
                  {topic.warningSigns.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-emerald">
                  What the scammer wants
                </h3>
                <p className="mt-2">{topic.scammerWants}</p>
              </div>
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-emerald">
                  What to verify
                </h3>
                <ul className="mt-2 list-disc space-y-1 pl-5">
                  {topic.verify.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-emerald">
                  Before you respond
                </h3>
                <ul className="mt-2 list-disc space-y-1 pl-5">
                  {topic.beforeResponding.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-emerald">
                  If you already interacted
                </h3>
                <ul className="mt-2 list-disc space-y-1 pl-5">
                  {topic.ifAlreadyInteracted.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}
