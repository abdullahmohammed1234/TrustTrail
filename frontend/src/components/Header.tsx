interface HeaderProps {
  apiOnline: boolean | null;
  apiVersion?: string;
}

export function Header({ apiOnline, apiVersion }: HeaderProps) {
  return (
    <header className="border-b border-line/80 bg-obsidian/70 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <div className="flex min-w-0 items-baseline gap-3">
          <span className="font-display text-xl font-extrabold tracking-tight text-ink sm:text-2xl">
            TrustTrail
          </span>
          <span className="hidden text-xs font-medium uppercase tracking-[0.18em] text-mist sm:inline">
            Investigation
          </span>
        </div>
        <div
          className="flex items-center gap-2 text-xs text-mist"
          aria-live="polite"
        >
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
          <span>
            {apiOnline === null
              ? "Checking API…"
              : apiOnline
                ? `API online${apiVersion ? ` · v${apiVersion}` : ""}`
                : "API unreachable"}
          </span>
        </div>
      </div>
    </header>
  );
}
