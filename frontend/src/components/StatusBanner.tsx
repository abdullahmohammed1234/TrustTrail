import type { ReactNode } from "react";

interface StatusBannerProps {
  tone: "error" | "info" | "warning";
  title: string;
  children?: ReactNode;
}

export function StatusBanner({ tone, title, children }: StatusBannerProps) {
  const toneClass =
    tone === "error"
      ? "border-red/40 bg-red/10 text-red"
      : tone === "warning"
        ? "border-amber/40 bg-amber/10 text-amber"
        : "border-emerald/30 bg-emerald/10 text-emerald";

  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={`rounded-xl border px-4 py-3 ${toneClass}`}
    >
      <p className="font-semibold text-ink">{title}</p>
      {children ? <div className="mt-1 text-sm text-mist">{children}</div> : null}
    </div>
  );
}
