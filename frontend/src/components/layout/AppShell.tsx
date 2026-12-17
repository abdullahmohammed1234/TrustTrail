import type { ReactNode } from "react";
import { Link, NavLink } from "react-router-dom";
import { useInvestigation } from "../../context/InvestigationContext";

interface AppShellProps {
  apiOnline: boolean | null;
  apiVersion?: string;
  children: ReactNode;
}

export function AppShell({ apiOnline, apiVersion, children }: AppShellProps) {
  const { report } = useInvestigation();

  return (
    <div className="min-h-screen">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <header className="sticky top-0 z-20 border-b border-line/80 bg-obsidian/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-4">
            <Link
              to="/"
              className="font-display text-lg font-extrabold tracking-tight text-ink sm:text-xl"
            >
              TrustTrail
            </Link>
            <nav className="flex items-center gap-0.5 sm:gap-1" aria-label="Primary">
              <NavLink
                to="/investigate"
                className={({ isActive }) =>
                  `rounded-lg px-2 py-1.5 text-xs font-medium transition sm:px-3 sm:text-sm ${
                    isActive ? "bg-slate-panel text-ink" : "text-mist hover:text-ink"
                  }`
                }
              >
                Investigate
              </NavLink>
              <NavLink
                to="/report"
                className={({ isActive }) =>
                  `rounded-lg px-2 py-1.5 text-xs font-medium transition sm:px-3 sm:text-sm ${
                    isActive ? "bg-slate-panel text-ink" : "text-mist hover:text-ink"
                  } ${report ? "" : "pointer-events-none opacity-40"}`
                }
                aria-disabled={!report}
              >
                Report
              </NavLink>
              <Link
                to="/"
                className="hidden rounded-lg px-2 py-1.5 text-xs font-medium text-mist transition hover:text-ink sm:inline sm:px-3 sm:text-sm"
              >
                Home
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-2 text-xs text-mist" aria-live="polite">
            <span
              className={`inline-block h-2 w-2 rounded-full ${
                apiOnline === null
                  ? "bg-mist/50 animate-pulse-soft"
                  : apiOnline
                    ? "bg-emerald"
                    : "bg-red"
              }`}
              aria-hidden
            />
            <span className="hidden sm:inline">
              {apiOnline === null
                ? "Checking API…"
                : apiOnline
                  ? `API online${apiVersion ? ` · v${apiVersion}` : ""}`
                  : "API unreachable"}
            </span>
            <span className="sm:hidden">
              {apiOnline === null ? "…" : apiOnline ? "Online" : "Offline"}
            </span>
          </div>
        </div>
      </header>

      <main id="main-content" className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8" tabIndex={-1}>
        {children}
      </main>

      <footer className="border-t border-line/70 px-4 py-5 text-center text-xs text-mist">
        Heuristic investigation · no message storage · no URL visitation
      </footer>
    </div>
  );
}
