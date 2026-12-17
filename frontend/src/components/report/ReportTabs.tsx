import { useId, useState } from "react";
import type { ReactNode } from "react";

export type ReportTabId =
  | "overview"
  | "evidence"
  | "impact"
  | "act"
  | "learn"
  | "transparency"
  | "technical";

interface TabDef {
  id: ReportTabId;
  label: string;
  panel: ReactNode;
}

interface ReportTabsProps {
  tabs: TabDef[];
  defaultTab?: ReportTabId;
}

export function ReportTabs({ tabs, defaultTab = "overview" }: ReportTabsProps) {
  const baseId = useId();
  const [active, setActive] = useState<ReportTabId>(defaultTab);
  const activeTab = tabs.find((t) => t.id === active) ?? tabs[0];

  return (
    <div>
      <div
        role="tablist"
        aria-label="Investigation report sections"
        className="flex gap-1 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {tabs.map((tab) => {
          const selected = tab.id === activeTab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`${baseId}-${tab.id}-tab`}
              aria-selected={selected}
              aria-controls={`${baseId}-${tab.id}-panel`}
              tabIndex={selected ? 0 : -1}
              className={`shrink-0 rounded-lg px-3 py-2 text-sm font-semibold transition ${
                selected
                  ? "bg-emerald text-obsidian"
                  : "border border-line bg-charcoal/60 text-mist hover:text-ink"
              }`}
              onClick={() => setActive(tab.id)}
              onKeyDown={(event) => {
                const idx = tabs.findIndex((t) => t.id === activeTab.id);
                if (event.key === "ArrowRight") {
                  event.preventDefault();
                  const next = tabs[(idx + 1) % tabs.length];
                  if (next) setActive(next.id);
                }
                if (event.key === "ArrowLeft") {
                  event.preventDefault();
                  const prev = tabs[(idx - 1 + tabs.length) % tabs.length];
                  if (prev) setActive(prev.id);
                }
              }}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div
        role="tabpanel"
        id={`${baseId}-${activeTab.id}-panel`}
        aria-labelledby={`${baseId}-${activeTab.id}-tab`}
        className="mt-4 animate-fade-up"
      >
        {activeTab.panel}
      </div>
    </div>
  );
}
