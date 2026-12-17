import { useId, useState } from "react";
import type { ReactNode } from "react";
import { Link, NavLink } from "react-router-dom";

interface SiteShellProps {
  children: ReactNode;
}

const NAV = [
  { to: "/academy", label: "Academy" },
  { to: "/product", label: "Product" },
  { to: "/how-it-works", label: "How it works" },
  { to: "/privacy", label: "Privacy" },
  { to: "/about", label: "About" },
] as const;

export function SiteShell({ children }: SiteShellProps) {
  const [open, setOpen] = useState(false);
  const menuId = useId();

  return (
    <div className="min-h-screen">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <header className="sticky top-0 z-30 border-b border-line/80 bg-obsidian/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link
            to="/"
            className="font-display text-lg font-extrabold tracking-tight text-ink sm:text-xl"
            onClick={() => setOpen(false)}
          >
            TrustTrail
          </Link>

          <nav className="hidden items-center gap-1 md:flex" aria-label="Marketing">
            {NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                    isActive ? "bg-slate-panel text-ink" : "text-mist hover:text-ink"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <Link
              to="/investigate"
              className="ml-2 rounded-full bg-emerald px-4 py-1.5 text-sm font-bold text-obsidian hover:bg-emerald-dim"
            >
              Investigate
            </Link>
          </nav>

          <div className="flex items-center gap-2 md:hidden">
            <Link
              to="/investigate"
              className="rounded-full bg-emerald px-3 py-1.5 text-xs font-bold text-obsidian"
            >
              Investigate
            </Link>
            <button
              type="button"
              className="rounded-lg border border-line px-3 py-1.5 text-xs font-semibold text-mist"
              aria-expanded={open}
              aria-controls={menuId}
              onClick={() => setOpen((v) => !v)}
            >
              {open ? "Close" : "Menu"}
            </button>
          </div>
        </div>

        {open ? (
          <nav
            id={menuId}
            className="border-t border-line/80 px-4 py-3 md:hidden"
            aria-label="Mobile"
          >
            <ul className="space-y-1">
              {NAV.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    className={({ isActive }) =>
                      `block rounded-lg px-3 py-2 text-sm font-medium ${
                        isActive ? "bg-slate-panel text-ink" : "text-mist"
                      }`
                    }
                    onClick={() => setOpen(false)}
                  >
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}
      </header>

      <main id="main-content" tabIndex={-1}>
        {children}
      </main>

      <footer className="border-t border-line/70">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 sm:px-6 md:flex-row md:items-start md:justify-between">
          <div>
            <p className="font-display text-base font-bold text-ink">TrustTrail</p>
            <p className="mt-1 max-w-sm text-sm text-mist">
              Evidence-first scam investigation for students. Heuristic indicators only — not
              confirmed malice.
            </p>
          </div>
          <nav aria-label="Footer" className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-mist">
            <Link to="/academy" className="hover:text-ink">
              Academy
            </Link>
            <Link to="/product" className="hover:text-ink">
              Product
            </Link>
            <Link to="/how-it-works" className="hover:text-ink">
              How it works
            </Link>
            <Link to="/privacy" className="hover:text-ink">
              Privacy
            </Link>
            <Link to="/about" className="hover:text-ink">
              About
            </Link>
            <Link to="/investigate" className="hover:text-ink">
              Investigate
            </Link>
          </nav>
        </div>
        <p className="border-t border-line/50 px-4 py-4 text-center text-xs text-mist">
          No message storage · no URL visitation · no accounts
        </p>
      </footer>
    </div>
  );
}
