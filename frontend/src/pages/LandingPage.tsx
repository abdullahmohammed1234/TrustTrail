import { Link } from "react-router-dom";
import { SiteShell } from "../components/layout/SiteShell";
import { ProductPreview } from "../components/marketing/ProductPreview";

const THREATS = [
  {
    title: "Fake university account warnings",
    body: "Messages claiming a portal will lock unless you “verify” with a password or OTP.",
  },
  {
    title: "Scholarship and financial-aid scams",
    body: "Guaranteed awards that demand processing fees, gift cards, or off-channel payments.",
  },
  {
    title: "Fraudulent internships and job offers",
    body: "Too-good remote roles that ask for banking details before any legitimate onboarding.",
  },
  {
    title: "Marketplace payment scams",
    body: "Buyers steering students off-platform into irreversible gift-card or wire payments.",
  },
  {
    title: "Student organization impersonation",
    body: "Spoofed IT desks, financial-aid offices, or campus groups pressing for urgent action.",
  },
];

const CAPABILITIES = [
  {
    title: "Message investigation",
    body: "Paste SMS, email, or chat text and surface linguistic pressure tactics with cited spans.",
  },
  {
    title: "URL structure analysis",
    body: "Inspect scheme, host, path, and lookalike cues without visiting the destination.",
  },
  {
    title: "Explainable evidence",
    body: "Every finding includes quotes, categories, and offsets — not a black-box verdict.",
  },
  {
    title: "Transparent risk assessment",
    body: "A weighted heuristic score with visible contributions — labelled as indicators, not probability.",
  },
  {
    title: "Actionable recommendations",
    body: "Prioritized next steps students can take without needing a security background.",
  },
  {
    title: "Scam-awareness education",
    body: "Short technique notes that explain why patterns look suspicious.",
  },
];

const STEPS = [
  {
    n: "01",
    title: "Submit suspicious content",
    body: "Choose message or URL mode and paste what you received.",
  },
  {
    n: "02",
    title: "Analyze indicators",
    body: "Deterministic rules examine language and URL structure in memory.",
  },
  {
    n: "03",
    title: "Review findings and evidence",
    body: "See highlighted spans, categories, and a severity overview.",
  },
  {
    n: "04",
    title: "Act on recommendations",
    body: "Follow practical guidance and learn the techniques involved.",
  },
];

export function LandingPage() {
  return (
    <SiteShell>
      <section className="relative overflow-hidden border-b border-line/60">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:py-16">
          <div className="animate-fade-up">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald">
              Student scam investigation
            </p>
            <h1 className="mt-4 font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-ink sm:text-5xl">
              Don&apos;t just detect suspicious messages.{" "}
              <span className="text-emerald">Understand the threat.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-mist sm:text-lg">
              An explainable, privacy-conscious student safety platform that connects scam
              investigation, practical response, and interactive digital-safety education — without
              storing private messages or claiming confirmed malice.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/investigate" className="btn-primary">
                Investigate a message
              </Link>
              <Link to="/academy" className="btn-secondary">
                Try Signal Comparison
              </Link>
            </div>
            <p className="mt-5 text-xs text-mist">
              No accounts · no message history · no automatic URL fetching · local demo · heuristics
              are not guarantees
            </p>
            <ol className="journey-rail mt-8 max-w-xl text-xs text-mist">
              {[
                ["01", "Investigate", "Paste or load a synthetic scenario"],
                ["02", "Understand", "Review evidence-backed findings"],
                ["03", "Impact", "Signal → technique → consequence → response"],
                ["04", "Act & Learn", "Checklist next steps + Academy comparison"],
              ].map(([n, title, body]) => (
                <li key={n} className="rounded-lg border border-line/70 bg-obsidian/40 px-3 py-2">
                  <p className="font-mono text-[10px] text-emerald">{n}</p>
                  <p className="mt-1 font-semibold text-ink">{title}</p>
                  <p className="mt-0.5 leading-snug">{body}</p>
                </li>
              ))}
            </ol>
          </div>
          <div className="animate-fade-up [animation-delay:80ms]">
            <ProductPreview />
          </div>
        </div>
      </section>

      <section className="border-b border-line/60">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald">Problem</p>
          <h2 className="mt-3 max-w-2xl font-display text-3xl font-bold text-ink">
            Students face targeted social engineering — not generic spam.
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-mist sm:text-base">
            Attackers impersonate campus offices, dangled scholarships, and marketplace buyers.
            Opaque risk scores rarely teach what to look for.
          </p>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {THREATS.map((item) => (
              <li key={item.title} className="border-l-2 border-emerald/50 pl-4">
                <h3 className="font-semibold text-ink">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-mist">{item.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="border-b border-line/60">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald">
            Capabilities
          </p>
          <h2 className="mt-3 max-w-2xl font-display text-3xl font-bold text-ink">
            An investigation workbench, not a black-box detector.
          </h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {CAPABILITIES.map((item) => (
              <div key={item.title}>
                <h3 className="font-semibold text-ink">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-mist">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-line/60 bg-charcoal/35">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald">
            Differentiation
          </p>
          <h2 className="mt-3 max-w-2xl font-display text-3xl font-bold text-ink">
            Evidence first. Student focused. Privacy by architecture.
          </h2>
          <div className="mt-8 grid gap-8 lg:grid-cols-3">
            <div>
              <h3 className="font-semibold text-emerald">Evidence-first</h3>
              <p className="mt-2 text-sm leading-relaxed text-mist">
                Findings cite observable text or URL structure. Invalid highlight spans are
                omitted — never silently clamped to the wrong characters.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-emerald">Student-focused</h3>
              <p className="mt-2 text-sm leading-relaxed text-mist">
                Language, examples, and recommendations target campus threats: aid portals,
                internships, marketplace chats, and IT impersonation.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-emerald">Privacy-conscious</h3>
              <p className="mt-2 text-sm leading-relaxed text-mist">
                No accounts, no database, no message persistence. Analysis runs in memory;
                submitted URLs are never fetched.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-line/60" id="how-it-works-preview">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald">
            How it works
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold text-ink">
            Four steps from paste to action.
          </h2>
          <ol className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step) => (
              <li key={step.n}>
                <p className="font-mono text-xs text-emerald">{step.n}</p>
                <h3 className="mt-2 font-semibold text-ink">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-mist">{step.body}</p>
              </li>
            ))}
          </ol>
          <Link
            to="/how-it-works"
            className="mt-8 inline-flex text-sm font-semibold text-emerald hover:underline"
          >
            Read the methodology →
          </Link>
        </div>
      </section>

      <section className="border-b border-line/60 bg-charcoal/25">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald">
            TrustTrail Academy
          </p>
          <h2 className="mt-3 max-w-2xl font-display text-3xl font-bold text-ink">
            Learn to recognize the threat before it happens.
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-mist sm:text-base">
            Interactive challenges teach campus scam patterns, then compare your judgment with the
            real TrustTrail investigation engine — session-only progress, no accounts.
          </p>
          <Link
            to="/academy"
            className="mt-6 inline-flex rounded-full bg-emerald px-5 py-2.5 text-sm font-bold text-obsidian hover:bg-emerald-dim"
          >
            Open Academy
          </Link>
        </div>
      </section>

      <section className="border-b border-line/60">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald">
            Trust & privacy
          </p>
          <h2 className="mt-3 max-w-2xl font-display text-3xl font-bold text-ink">
            Designed so private messages stay private.
          </h2>
          <ul className="mt-6 max-w-3xl space-y-3 text-sm leading-relaxed text-mist">
            <li>No message history and no message persistence by the application.</li>
            <li>No automatic outbound fetching of submitted URLs.</li>
            <li>Deterministic heuristic analysis — not machine learning or live threat intel.</li>
            <li>
              Transparent limitations: scores are indicators, not malware verdicts or safety
              guarantees.
            </li>
          </ul>
          <Link
            to="/privacy"
            className="mt-6 inline-flex text-sm font-semibold text-emerald hover:underline"
          >
            Full privacy statement →
          </Link>
        </div>
      </section>

      <section>
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="panel px-6 py-10 text-center sm:px-10">
            <h2 className="font-display text-3xl font-bold text-ink">
              Investigate a suspicious message with evidence you can see.
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm text-mist">
              Load a curated student scenario or paste your own content. TrustTrail runs real
              analysis against the Flask detection API — results are never fabricated in the UI.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link
                to="/investigate"
                className="rounded-full bg-emerald px-5 py-2.5 text-sm font-bold text-obsidian hover:bg-emerald-dim"
              >
                Open investigation workspace
              </Link>
              <Link
                to="/academy"
                className="rounded-full border border-line px-5 py-2.5 text-sm font-semibold text-mist hover:text-ink"
              >
                Practice in Academy
              </Link>
            </div>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
