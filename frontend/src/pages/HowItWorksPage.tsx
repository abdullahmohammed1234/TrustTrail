import { Link } from "react-router-dom";
import { SiteShell } from "../components/layout/SiteShell";

const PIPELINE = [
  {
    title: "Validate input",
    body: "Mode, length, and URL scheme checks run before analysis. Invalid requests never reach scoring.",
  },
  {
    title: "Extract URLs",
    body: "Message mode extracts candidate links from text. URL mode analyzes the submitted URL only.",
  },
  {
    title: "Apply text rules",
    body: "Modular detectors for urgency, credential harvest, payment pressure, impersonation, obfuscation, shorteners, and related patterns.",
  },
  {
    title: "Analyze URL structure",
    body: "Scheme, host, path, IP literals, userinfo, punycode hints, lookalikes against a small static brand list — without fetching pages.",
  },
  {
    title: "Build evidence",
    body: "Each finding requires evidence (text spans as Unicode code-point offsets, URL components, or structural notes).",
  },
  {
    title: "Score and recommend",
    body: "Weighted contributions produce a 0–100 heuristic score and severity band, plus prioritized recommendations and technique notes.",
  },
];

const RULE_GROUPS = [
  {
    title: "Linguistic indicators",
    items: [
      "Urgency / deadline pressure",
      "Account closure threats",
      "Credential or OTP requests",
      "Gift-card / payment pressure",
      "Authority impersonation cues",
      "Too-good scholarship language",
    ],
  },
  {
    title: "Link & structure indicators",
    items: [
      "Known URL shorteners in text",
      "IP-literal hosts",
      "Suspicious URL shape flags",
      "Lookalike host heuristics",
      "Channel mismatch hints (e.g. secrets over SMS)",
    ],
  },
];

export function HowItWorksPage() {
  return (
    <SiteShell>
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald">
          Methodology
        </p>
        <h1 className="mt-3 max-w-3xl font-display text-4xl font-extrabold text-ink">
          How TrustTrail investigates
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-mist">
          TrustTrail is a deterministic heuristic investigator. Detected indicators mean something
          looked suspicious under documented rules — not that content is proven malicious.
        </p>

        <section className="mt-12">
          <h2 className="font-display text-2xl font-bold text-ink">Detection pipeline</h2>
          <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {PIPELINE.map((step, idx) => (
              <li key={step.title} className="rounded-xl border border-line bg-charcoal/40 p-4">
                <p className="font-mono text-xs text-emerald">
                  {String(idx + 1).padStart(2, "0")}
                </p>
                <h3 className="mt-2 font-semibold text-ink">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-mist">{step.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="mt-14">
          <h2 className="font-display text-2xl font-bold text-ink">Implemented rule families</h2>
          <p className="mt-3 max-w-2xl text-sm text-mist">
            Rules are pure functions in the Flask detection package. Weights and severity bands are
            fixed for honesty — they are not tuned to dress up demos.
          </p>
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            {RULE_GROUPS.map((group) => (
              <div key={group.title} className="rounded-xl border border-line bg-obsidian/40 p-5">
                <h3 className="font-semibold text-ink">{group.title}</h3>
                <ul className="mt-3 space-y-2 text-sm text-mist">
                  {group.items.map((item) => (
                    <li key={item}>· {item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-14 grid gap-8 lg:grid-cols-2">
          <div>
            <h2 className="font-display text-2xl font-bold text-ink">Scoring & severity</h2>
            <p className="mt-3 text-sm leading-relaxed text-mist">
              Findings contribute weighted points. Category caps and limited synergies prevent a
              single theme from dominating unrealistically. Severity bands map from the final
              integer score (info → critical). The UI labels this a{" "}
              <strong className="text-ink">heuristic risk score</strong>, not a probability.
            </p>
          </div>
          <div>
            <h2 className="font-display text-2xl font-bold text-ink">Evidence integrity</h2>
            <p className="mt-3 text-sm leading-relaxed text-mist">
              Text offsets are Unicode code points. The frontend converts them to UTF-16 for
              rendering. Invalid or overlapping ranges are handled safely — TrustTrail will not
              invent evidence to fill gaps.
            </p>
          </div>
        </section>

        <section className="mt-14 rounded-xl border border-amber/30 bg-amber/5 p-5">
          <h2 className="font-display text-xl font-bold text-ink">
            Indicators ≠ confirmed malicious behavior
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-mist">
            A high score means multiple suspicious indicators clustered. A low score means few
            rules fired. Neither is a courtroom verdict, malware classification, or safety
            guarantee. Always verify through official channels you already trust.
          </p>
        </section>

        <div className="mt-10 flex flex-wrap gap-3">
          <Link
            to="/investigate"
            className="rounded-full bg-emerald px-5 py-2.5 text-sm font-bold text-obsidian hover:bg-emerald-dim"
          >
            Run an investigation
          </Link>
          <Link
            to="/privacy"
            className="rounded-full border border-line px-5 py-2.5 text-sm font-semibold text-mist hover:text-ink"
          >
            Privacy model
          </Link>
        </div>
      </div>
    </SiteShell>
  );
}
