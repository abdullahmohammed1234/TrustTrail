import type { InvestigationResponse } from "../api/types";
import { FindingCard } from "./FindingCard";
import { HighlightViewer } from "./HighlightViewer";
import { RecommendationList } from "./RecommendationList";
import { RiskMeter } from "./RiskMeter";
import { TechniquePanel } from "./TechniquePanel";
import { UrlPanel } from "./UrlPanel";

interface InvestigationReportProps {
  report: InvestigationResponse;
  analyzedMessage: string | null;
}

export function InvestigationReport({ report, analyzedMessage }: InvestigationReportProps) {
  return (
    <div className="animate-fade-up space-y-4" aria-live="polite">
      <section className="panel p-4 sm:p-6">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald">
          Investigation report
        </p>
        <h2 className="mt-2 font-display text-2xl font-bold text-ink sm:text-3xl">
          Indicators reviewed
        </h2>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-mist sm:text-base">
          {report.summary}
        </p>
        <p className="mt-4 rounded-lg border border-line bg-obsidian/50 px-3 py-2 text-xs leading-relaxed text-mist">
          {report.disclaimer}
        </p>
        <p className="mt-3 font-mono text-[11px] text-mist">
          id {report.investigationId} · {report.analyzedAt} · contract {report.contractVersion}
        </p>
      </section>

      <RiskMeter
        severity={report.severity}
        riskScore={report.riskScore}
        breakdown={report.breakdown}
      />

      {report.mode === "message" && analyzedMessage ? (
        <HighlightViewer
          message={analyzedMessage}
          highlights={report.highlights}
          highlightEncoding={report.highlightEncoding}
          messageLength={report.input.messageLength}
        />
      ) : null}

      {report.mode === "message" &&
      analyzedMessage &&
      report.findings.length > 0 &&
      report.highlights.length === 0 ? (
        <p className="text-sm text-mist" role="status">
          Findings are listed below. No text-span highlights were returned for this message
          (for example, URL-only or structural evidence).
        </p>
      ) : null}

      <section className="panel p-4 sm:p-5" aria-label="Findings">
        <h3 className="font-display text-lg font-bold text-ink">
          Findings ({report.findings.length})
        </h3>
        {report.findings.length === 0 ? (
          <p className="mt-3 text-sm text-mist">
            No rule hits. A low score does not mean the content is safe — stay cautious with
            unexpected requests.
          </p>
        ) : (
          <div className="mt-4 space-y-3">
            {report.findings.map((f) => (
              <FindingCard key={f.id} finding={f} />
            ))}
          </div>
        )}
      </section>

      <UrlPanel urls={report.urls} />
      <RecommendationList recommendations={report.recommendations} />
      <TechniquePanel techniques={report.techniques} />
    </div>
  );
}
