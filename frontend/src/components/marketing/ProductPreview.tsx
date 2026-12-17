/** Static preview of the investigation UI for marketing surfaces — not live data. */
export function ProductPreview() {
  return (
    <div
      className="panel overflow-hidden shadow-[0_24px_80px_rgba(0,0,0,0.45)]"
      aria-hidden="true"
    >
      <div className="flex items-center justify-between border-b border-line/80 bg-obsidian/70 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-emerald" />
          <span className="text-xs font-medium text-mist">Investigate · message</span>
        </div>
        <span className="rounded-full border border-red/40 bg-red/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-red">
          High
        </span>
      </div>
      <div className="grid gap-0 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-3 border-b border-line/70 p-4 lg:border-b-0 lg:border-r">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-mist">
            Suspicious message
          </p>
          <p className="rounded-lg border border-line/80 bg-obsidian/80 p-3 font-mono text-[11px] leading-relaxed text-mist">
            FINANCIAL AID: Aid on hold.{" "}
            <mark className="mark-urgency rounded-sm px-0.5 text-ink">Act now within 24 hours</mark>{" "}
            or{" "}
            <mark className="mark-urgency rounded-sm px-0.5 text-ink">account will be suspended</mark>
            . Verify at{" "}
            <mark className="mark-suspicious_link rounded-sm px-0.5 text-ink">http://bit.ly/…</mark>{" "}
            and{" "}
            <mark className="mark-credential_harvest rounded-sm px-0.5 text-ink">
              reply with your password
            </mark>
            .
          </p>
          <div className="flex gap-2">
            <span className="rounded-full bg-emerald px-3 py-1 text-[11px] font-bold text-obsidian">
              Investigate
            </span>
            <span className="rounded-full border border-line px-3 py-1 text-[11px] text-mist">
              Examples
            </span>
          </div>
        </div>
        <div className="space-y-3 p-4">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-mist">
              Heuristic risk score
            </p>
            <p className="mt-1 font-display text-4xl font-extrabold tabular-nums text-ink">84</p>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line">
              <div className="h-full w-[84%] rounded-full bg-gradient-to-r from-emerald via-amber to-red" />
            </div>
          </div>
          <ul className="space-y-2 text-[11px]">
            <li className="rounded-lg border border-line/80 bg-obsidian/50 px-3 py-2">
              <span className="font-semibold text-ink">Credential request</span>
              <span className="mt-0.5 block text-mist">password · high</span>
            </li>
            <li className="rounded-lg border border-line/80 bg-obsidian/50 px-3 py-2">
              <span className="font-semibold text-ink">Urgency language</span>
              <span className="mt-0.5 block text-mist">act now · medium</span>
            </li>
            <li className="rounded-lg border border-line/80 bg-obsidian/50 px-3 py-2">
              <span className="font-semibold text-ink">URL shortener</span>
              <span className="mt-0.5 block text-mist">bit.ly · low</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
