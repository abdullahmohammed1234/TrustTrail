import { Link } from "react-router-dom";
import { SiteShell } from "../components/layout/SiteShell";
import { ProductPreview } from "../components/marketing/ProductPreview";

export function ProductPage() {
  return (
    <SiteShell>
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald">Product</p>
        <h1 className="mt-3 max-w-3xl font-display text-4xl font-extrabold text-ink">
          What TrustTrail actually does
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-mist">
          TrustTrail is a two-stage investigation product: a focused workspace for submitting
          content, and a tabbed report that surfaces evidence, recommendations, and educational
          context — without inventing certainty.
        </p>

        <div className="mt-10 max-w-4xl">
          <ProductPreview />
          <p className="mt-3 text-xs text-mist">
            Preview mirrors the real investigate/report UI. Live results always come from the API.
          </p>
        </div>

        <div className="mt-14 grid gap-10 lg:grid-cols-2">
          <section>
            <h2 className="font-display text-2xl font-bold text-ink">Investigation workspace</h2>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-mist">
              <li>Message and URL modes with optional channel context (SMS, email, chat, other).</li>
              <li>Client-side validation for empty input, length limits, and URL schemes.</li>
              <li>
                Curated student demo scenarios that load into the form — investigation still calls
                the real backend.
              </li>
              <li>Clear loading, API-offline, and error states.</li>
            </ul>
          </section>
          <section>
            <h2 className="font-display text-2xl font-bold text-ink">Investigation report</h2>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-mist">
              <li>
                <strong className="text-ink">Overview</strong> — severity, heuristic score, key
                findings, and “Before you act” closeout.
              </li>
              <li>
                <strong className="text-ink">Evidence</strong> — highlighted spans and expandable
                finding details with quotes and offsets.
              </li>
              <li>
                <strong className="text-ink">Act</strong> — Action Center next steps tied to
                findings, plus Academy or safety links.
              </li>
              <li>
                <strong className="text-ink">Learn</strong> — technique explanations and engine
                recommendations.
              </li>
              <li>
                <strong className="text-ink">Transparency</strong> — what can be checked, what was
                found, and what cannot be verified.
              </li>
              <li>
                <strong className="text-ink">Technical</strong> — score contributions and URL
                structure when present.
              </li>
            </ul>
          </section>
        </div>

        <section className="mt-14">
          <h2 className="font-display text-2xl font-bold text-ink">What you will not see claimed</h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-mist">
            TrustTrail does not claim live threat intelligence, malware sandboxing, inbox access,
            machine-learning detection, or confirmed criminal activity. A low score means few
            heuristics fired — not that content is safe.
          </p>
        </section>

        <div className="mt-10 flex flex-wrap gap-3">
          <Link
            to="/investigate"
            className="rounded-full bg-emerald px-5 py-2.5 text-sm font-bold text-obsidian hover:bg-emerald-dim"
          >
            Try the workspace
          </Link>
          <Link
            to="/how-it-works"
            className="rounded-full border border-line px-5 py-2.5 text-sm font-semibold text-mist hover:text-ink"
          >
            Detection methodology
          </Link>
        </div>
      </div>
    </SiteShell>
  );
}
