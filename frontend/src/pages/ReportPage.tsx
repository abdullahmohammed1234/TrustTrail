import { Link, Navigate } from "react-router-dom";
import { FindingCard } from "../components/FindingCard";
import { HighlightViewer } from "../components/HighlightViewer";
import { AppShell } from "../components/layout/AppShell";
import { ActionCenter } from "../components/report/ActionCenter";
import { BeforeYouAct } from "../components/report/BeforeYouAct";
import { EvidenceImpactTrail } from "../components/report/EvidenceImpactTrail";
import { ReportTabs } from "../components/report/ReportTabs";
import { TransparencyPanel } from "../components/report/TransparencyPanel";
import { buildActionCenter } from "../lib/actionCenter";
import { buildEvidenceImpactTrail } from "../lib/evidenceImpactTrail";
import { severityClass, severityLabel } from "../lib/severity";
import { useInvestigation } from "../context/InvestigationContext";

interface ReportPageProps {
  apiOnline: boolean | null;
  apiVersion?: string;
}

export function ReportPage({ apiOnline, apiVersion }: ReportPageProps) {
  const { report, analyzedMessage, clearInvestigation } = useInvestigation();

  if (!report) {
    return <Navigate to="/investigate" replace />;
  }

  const action = buildActionCenter(report);
  const impactTrail = buildEvidenceImpactTrail(report);
  const topFindings = [...report.findings]
    .sort((a, b) => b.weight - a.weight)
    .slice(0, 3);

  return (
    <AppShell apiOnline={apiOnline} apiVersion={apiVersion}>
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald">
            Investigation report
          </p>
          <h1 className="mt-2 font-display text-2xl font-extrabold text-ink sm:text-3xl">
            What TrustTrail found
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-mist">{report.summary}</p>
          <p className="mt-2 text-xs text-mist">
            Indicators and evidence only — not a confirmation of malice, compromise, or safety.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/investigate" className="btn-secondary !px-4 !py-2">
            Back to investigate
          </Link>
          <Link
            to={action.learning.href}
            className="btn-secondary !border-emerald/40 !px-4 !py-2 !text-emerald hover:!bg-emerald/10"
          >
            Related learning
          </Link>
          <Link
            to="/investigate"
            onClick={() => clearInvestigation()}
            className="btn-primary !px-4 !py-2"
          >
            New investigation
          </Link>
        </div>
      </div>

      <ReportTabs
        tabs={[
          {
            id: "overview",
            label: "Overview",
            panel: (
              <div className="space-y-4">
                <section className="panel p-4 sm:p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h2 className="font-display text-lg font-bold text-ink">
                        Heuristic risk score
                      </h2>
                      <p className="mt-1 max-w-xl text-sm text-mist">
                        Weighted indicator score — not a probability, malware verdict, or safety
                        guarantee.
                      </p>
                    </div>
                    <span
                      className={`rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-wide ${severityClass(report.severity)}`}
                    >
                      {severityLabel(report.severity)}
                    </span>
                  </div>
                  <div className="mt-4 flex items-end gap-3">
                    <div className="font-display text-5xl font-extrabold tabular-nums text-ink">
                      {report.riskScore}
                    </div>
                    <div className="pb-2 text-sm text-mist">/ 100</div>
                  </div>
                  <div
                    className="mt-4 h-2 overflow-hidden rounded-full bg-slate-panel"
                    role="meter"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={report.riskScore}
                    aria-label="Heuristic risk score"
                  >
                    <div
                      className={`h-full rounded-full ${
                        report.riskScore >= 85
                          ? "bg-red"
                          : report.riskScore >= 60
                            ? "bg-amber"
                            : report.riskScore >= 35
                              ? "bg-emerald-dim"
                              : "bg-emerald"
                      }`}
                      style={{ width: `${Math.max(0, Math.min(100, report.riskScore))}%` }}
                    />
                  </div>
                </section>

                <section className="panel p-4 sm:p-5">
                  <h2 className="font-display text-lg font-bold text-ink">Why it matters</h2>
                  <p className="mt-2 text-sm leading-relaxed text-mist">
                    {topFindings.length > 0
                      ? "The strongest indicators below are evidence-backed cues students often miss under time pressure."
                      : "Few heuristics matched. That absence of indicators is informative — not proof of safety."}
                  </p>
                  {topFindings.length === 0 ? (
                    <p className="mt-3 text-sm text-mist">No rule hits in this investigation.</p>
                  ) : (
                    <div className="mt-3 space-y-2">
                      {topFindings.map((f) => (
                        <FindingCard key={f.id} finding={f} compact />
                      ))}
                    </div>
                  )}
                </section>

                {impactTrail.steps.length > 0 ? (
                  <section className="panel border-emerald/25 p-4 sm:p-5">
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-emerald">
                      Evidence-to-Impact
                    </p>
                    <h2 className="mt-2 font-display text-lg font-bold text-ink">
                      {impactTrail.steps.length} trail
                      {impactTrail.steps.length === 1 ? "" : "s"} from observed signals
                    </h2>
                    <p className="mt-2 text-sm text-mist">
                      Open the Impact tab to walk signal → possible technique → potential student
                      consequence → safer response. Interpretations are educational, not confirmed
                      attacks.
                    </p>
                  </section>
                ) : null}

                <BeforeYouAct closeout={action.closeout} />

                <p className="rounded-xl border border-line bg-obsidian/40 px-3 py-2 text-xs text-mist">
                  {report.disclaimer}
                </p>
              </div>
            ),
          },
          {
            id: "evidence",
            label: "Evidence",
            panel: (
              <div className="space-y-4">
                {report.mode === "message" && analyzedMessage ? (
                  <HighlightViewer
                    message={analyzedMessage}
                    highlights={report.highlights}
                    highlightEncoding={report.highlightEncoding}
                    messageLength={report.input.messageLength}
                  />
                ) : (
                  <p className="text-sm text-mist">
                    No message text highlights for this URL-only investigation. Structural URL
                    details are on the Technical tab.
                  </p>
                )}
                <section className="panel p-4 sm:p-5">
                  <h2 className="font-display text-lg font-bold text-ink">
                    All findings ({report.findings.length})
                  </h2>
                  <p className="mt-1 text-sm text-mist">
                    Expand a finding for quotes and code-point evidence ranges from the API.
                  </p>
                  <div className="mt-3 space-y-2">
                    {report.findings.length === 0 ? (
                      <p className="text-sm text-mist">No findings returned.</p>
                    ) : (
                      report.findings.map((f, idx) => (
                        <FindingCard key={f.id} finding={f} defaultOpen={idx === 0} />
                      ))
                    )}
                  </div>
                </section>
              </div>
            ),
          },
          {
            id: "impact",
            label: "Impact",
            panel: <EvidenceImpactTrail model={impactTrail} />,
          },
          {
            id: "act",
            label: "Act",
            panel: <ActionCenter model={action} />,
          },
          {
            id: "learn",
            label: "Learn",
            panel: (
              <div className="space-y-4">
                <section className="panel p-4 sm:p-5">
                  <h2 className="font-display text-lg font-bold text-ink">Techniques explained</h2>
                  <p className="mt-1 text-sm text-mist">
                    Educational notes for patterns observed in this investigation.
                  </p>
                  {report.techniques.length === 0 ? (
                    <p className="mt-3 text-sm text-mist">No technique cards for this result.</p>
                  ) : (
                    <ul className="mt-4 space-y-3">
                      {report.techniques.map((t) => (
                        <li
                          key={t.key}
                          className="rounded-xl border border-line bg-obsidian/40 p-4"
                        >
                          <h3 className="font-semibold text-ink">{t.title}</h3>
                          <p className="mt-2 text-sm leading-relaxed text-mist">{t.summary}</p>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
                <section className="panel p-4 sm:p-5">
                  <h2 className="font-display text-lg font-bold text-ink">API recommendations</h2>
                  <p className="mt-1 text-sm text-mist">
                    Returned by the detection engine. Prefer the Act tab for contextual next steps.
                  </p>
                  {report.recommendations.length === 0 ? (
                    <p className="mt-3 text-sm text-mist">No engine recommendations returned.</p>
                  ) : (
                    <ol className="mt-4 space-y-3">
                      {report.recommendations.map((rec, index) => (
                        <li
                          key={rec.id}
                          className="flex gap-3 text-sm leading-relaxed text-mist"
                        >
                          <span className="font-mono text-emerald">
                            {String(index + 1).padStart(2, "0")}
                          </span>
                          <span>{rec.text}</span>
                        </li>
                      ))}
                    </ol>
                  )}
                  <Link
                    to={action.learning.href}
                    className="mt-5 inline-flex text-sm font-semibold text-emerald hover:underline"
                  >
                    {action.learning.label} →
                  </Link>
                </section>
              </div>
            ),
          },
          {
            id: "transparency",
            label: "Transparency",
            panel: <TransparencyPanel report={report} />,
          },
          {
            id: "technical",
            label: "Technical",
            panel: (
              <div className="space-y-4">
                <section className="panel p-4 sm:p-5">
                  <h2 className="font-display text-lg font-bold text-ink">Score contributions</h2>
                  {report.breakdown.contributions.length === 0 ? (
                    <p className="mt-3 text-sm text-mist">No weighted contributions.</p>
                  ) : (
                    <ul className="mt-3 space-y-1.5">
                      {report.breakdown.contributions.map((c) => (
                        <li
                          key={`${c.findingId}-${c.ruleId}`}
                          className="flex items-center justify-between gap-3 font-mono text-xs"
                        >
                          <span className="truncate text-mist">{c.ruleId}</span>
                          <span className="tabular-nums text-emerald">+{c.points}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                  {report.breakdown.capsApplied.length > 0 ? (
                    <p className="mt-3 font-mono text-[11px] text-mist">
                      Caps: {report.breakdown.capsApplied.join(", ")}
                    </p>
                  ) : null}
                </section>

                {report.urls.length > 0 ? (
                  <section className="panel p-4 sm:p-5">
                    <h2 className="font-display text-lg font-bold text-ink">
                      URL structural analysis
                    </h2>
                    <p className="mt-1 text-sm text-mist">
                      Parsed locally without visiting destinations.
                    </p>
                    <ul className="mt-4 space-y-3">
                      {report.urls.map((u, i) => (
                        <li
                          key={`${u.raw}-${i}`}
                          className="rounded-xl border border-line bg-obsidian/40 p-4"
                        >
                          <p className="break-all font-mono text-sm text-ink">{u.raw}</p>
                          <dl className="mt-3 grid gap-2 text-xs text-mist sm:grid-cols-2">
                            <div>
                              <dt className="uppercase tracking-wide">Scheme</dt>
                              <dd className="font-mono text-ink">{u.scheme ?? "—"}</dd>
                            </div>
                            <div>
                              <dt className="uppercase tracking-wide">Host</dt>
                              <dd className="break-all font-mono text-ink">{u.host ?? "—"}</dd>
                            </div>
                            <div>
                              <dt className="uppercase tracking-wide">Registrable domain</dt>
                              <dd className="break-all font-mono text-ink">
                                {u.registrableDomain ?? "—"}
                              </dd>
                            </div>
                            <div>
                              <dt className="uppercase tracking-wide">Path</dt>
                              <dd className="break-all font-mono text-ink">{u.path || "—"}</dd>
                            </div>
                          </dl>
                          {u.flags.length > 0 ? (
                            <div className="mt-3 flex flex-wrap gap-2">
                              {u.flags.map((flag) => (
                                <span
                                  key={flag}
                                  className="rounded-full border border-amber/40 bg-amber/10 px-2 py-0.5 font-mono text-[10px] text-amber"
                                >
                                  {flag}
                                </span>
                              ))}
                            </div>
                          ) : null}
                        </li>
                      ))}
                    </ul>
                  </section>
                ) : null}

                <p className="font-mono text-[11px] text-mist">
                  id {report.investigationId} · {report.analyzedAt} · contract{" "}
                  {report.contractVersion}
                </p>
              </div>
            ),
          },
        ]}
      />
    </AppShell>
  );
}
