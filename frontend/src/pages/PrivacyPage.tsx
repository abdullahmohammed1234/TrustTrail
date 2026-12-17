import { Link } from "react-router-dom";
import { SiteShell } from "../components/layout/SiteShell";

export function PrivacyPage() {
  return (
    <SiteShell>
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald">Privacy</p>
        <h1 className="mt-3 font-display text-4xl font-extrabold text-ink">
          What TrustTrail processes — and what it does not
        </h1>
        <p className="mt-4 text-base leading-relaxed text-mist">
          This page describes the current implementation. It is not a legal policy for a commercial
          service, and it does not claim certifications TrustTrail does not hold.
        </p>

        <section className="mt-10">
          <h2 className="font-display text-2xl font-bold text-ink">Processed in an investigation</h2>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-relaxed text-mist">
            <li>The message text and/or URL you submit in the request body.</li>
            <li>Optional channel metadata (SMS, email, chat, other).</li>
            <li>
              Derived analysis artifacts returned in the JSON response (findings, highlights, score
              breakdown, recommendations).
            </li>
          </ul>
        </section>

        <section className="mt-10">
          <h2 className="font-display text-2xl font-bold text-ink">Not stored by design</h2>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-relaxed text-mist">
            <li>No user accounts or authentication.</li>
            <li>No application database for investigations.</li>
            <li>No message history feature.</li>
            <li>
              Frontend does not write submissions to <code className="text-ink">localStorage</code>{" "}
              or <code className="text-ink">sessionStorage</code>.
            </li>
            <li>
              Investigation results exist only in React memory until you refresh, clear, or start a
              new investigation that replaces them.
            </li>
          </ul>
        </section>

        <section className="mt-10">
          <h2 className="font-display text-2xl font-bold text-ink">Network behavior</h2>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-relaxed text-mist">
            <li>
              The browser sends investigation requests to the configured TrustTrail API origin.
            </li>
            <li>The API analyzes URL <em>structure</em> only — it does not fetch submitted URLs.</li>
            <li>
              Production CORS is restricted to configured origins (wildcard origins are rejected).
            </li>
            <li>Process-local rate limiting may apply to investigate requests.</li>
          </ul>
        </section>

        <section className="mt-10">
          <h2 className="font-display text-2xl font-bold text-ink">Logging posture</h2>
          <p className="mt-3 text-sm leading-relaxed text-mist">
            Application logging is designed to avoid writing raw message bodies. Operators who
            change hosting middleware, reverse proxies, or debug tooling could still introduce
            retention outside the application — TrustTrail cannot control every deployment layer.
          </p>
        </section>

        <section className="mt-10 rounded-xl border border-line bg-charcoal/40 p-5">
          <h2 className="font-display text-xl font-bold text-ink">Honest limits</h2>
          <p className="mt-2 text-sm leading-relaxed text-mist">
            Privacy-by-architecture reduces risk; it is not a guarantee against every possible
            operator misconfiguration, browser extension, or network observer on the path between
            your device and the API.
          </p>
        </section>

        <Link
          to="/investigate"
          className="mt-10 inline-flex rounded-full bg-emerald px-5 py-2.5 text-sm font-bold text-obsidian hover:bg-emerald-dim"
        >
          Investigate without creating an account
        </Link>
      </div>
    </SiteShell>
  );
}
