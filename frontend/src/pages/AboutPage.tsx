import { Link } from "react-router-dom";
import { SiteShell } from "../components/layout/SiteShell";

export function AboutPage() {
  return (
    <SiteShell>
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald">About</p>
        <h1 className="mt-3 font-display text-4xl font-extrabold text-ink">
          Built for student digital self-defense
        </h1>
        <p className="mt-4 text-base leading-relaxed text-mist">
          TrustTrail is a solo hackathon project aimed at the Cybersecurity & Digital Privacy
          Excellence category. It prioritizes explainability and privacy over theatrical certainty.
        </p>

        <section className="mt-10">
          <h2 className="font-display text-2xl font-bold text-ink">Audience</h2>
          <p className="mt-3 text-sm leading-relaxed text-mist">
            University and college students checking messages before they click, pay, or share
            credentials — plus peer mentors helping classmates triage suspicious content.
          </p>
        </section>

        <section className="mt-10">
          <h2 className="font-display text-2xl font-bold text-ink">Technology</h2>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-mist">
            <li>Frontend: React, TypeScript, Vite, Tailwind CSS, React Router</li>
            <li>Backend: Python, Flask, flask-cors</li>
            <li>Tests: Pytest, Vitest, Testing Library, Playwright smoke</li>
          </ul>
        </section>

        <section className="mt-10">
          <h2 className="font-display text-2xl font-bold text-ink">Architecture</h2>
          <p className="mt-3 text-sm leading-relaxed text-mist">
            A React SPA talks to a stateless Flask API. Detection rules live in modular packages
            under <code className="text-ink">backend/app/detection/</code>. The UI preserves the
            latest result in memory only while you navigate between{" "}
            <code className="text-ink">/investigate</code> and <code className="text-ink">/report</code>
            .
          </p>
        </section>

        <section className="mt-10">
          <h2 className="font-display text-2xl font-bold text-ink">Limitations</h2>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-relaxed text-mist">
            <li>Heuristic indicators only — not malware verdicts or legal conclusions.</li>
            <li>No live threat-intelligence feeds or reputation lookups.</li>
            <li>Lookalike detection uses a small static brand list.</li>
            <li>Rate limiting is process-local (prefer one worker for demos).</li>
            <li>Public production deployment may be pending depending on hosting readiness.</li>
          </ul>
        </section>

        <div className="mt-10 flex flex-wrap gap-3">
          <Link
            to="/investigate"
            className="rounded-full bg-emerald px-5 py-2.5 text-sm font-bold text-obsidian hover:bg-emerald-dim"
          >
            Open TrustTrail
          </Link>
          <Link
            to="/how-it-works"
            className="rounded-full border border-line px-5 py-2.5 text-sm font-semibold text-mist hover:text-ink"
          >
            How detection works
          </Link>
        </div>
      </div>
    </SiteShell>
  );
}
