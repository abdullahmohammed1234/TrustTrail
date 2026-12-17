import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { checkHealth, investigate } from "../api/client";
import { ApiClientError } from "../api/types";
import { InvestigationForm } from "../components/InvestigationForm";
import type { FormSubmitPayload } from "../components/InvestigationForm";
import { StatusBanner } from "../components/StatusBanner";
import { AppShell } from "../components/layout/AppShell";
import { useInvestigation } from "../context/InvestigationContext";

interface WorkspacePageProps {
  apiOnline: boolean | null;
  apiVersion?: string;
  setApiOnline: (value: boolean | null) => void;
  setApiVersion: (value: string | undefined) => void;
}

export function WorkspacePage({
  apiOnline,
  apiVersion,
  setApiOnline,
  setApiVersion,
}: WorkspacePageProps) {
  const navigate = useNavigate();
  const { report, setInvestigationResult } = useInvestigation();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errorDetails, setErrorDetails] = useState<string[]>([]);

  useEffect(() => {
    if (apiOnline !== null) return;
    const controller = new AbortController();
    checkHealth(controller.signal)
      .then((health) => {
        setApiOnline(health.status === "ok");
        setApiVersion(health.version);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        if (controller.signal.aborted) return;
        setApiOnline(false);
      });
    return () => controller.abort();
  }, [apiOnline, setApiOnline, setApiVersion]);

  async function handleSubmit(payload: FormSubmitPayload) {
    setLoading(true);
    setError(null);
    setErrorDetails([]);

    try {
      const result = await investigate({
        mode: payload.mode,
        message: payload.message,
        url: payload.url,
        channel: payload.channel,
      });
      setInvestigationResult(result, payload);
      setApiOnline(true);
      navigate("/report");
    } catch (err) {
      if (err instanceof ApiClientError) {
        setError(err.message);
        setErrorDetails(
          (err.details ?? [])
            .map((d) => [d.field, d.issue].filter(Boolean).join(": "))
            .filter(Boolean),
        );
        if (err.code === "NETWORK_ERROR") setApiOnline(false);
      } else {
        setError("An unexpected client error occurred.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <AppShell apiOnline={apiOnline} apiVersion={apiVersion}>
      <section className="mb-6 max-w-2xl animate-fade-up">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald">
          Student investigation workspace
        </p>
        <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
          Check a message or URL
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-mist sm:text-base">
          Paste suspicious content for an evidence-backed heuristic review. TrustTrail does not
          store submissions, visit links, or claim confirmed malice.
        </p>
        <ol className="mt-4 list-decimal space-y-1 pl-5 text-sm text-mist">
          <li>Choose <strong className="text-ink">message</strong> or <strong className="text-ink">URL</strong> mode (and optional channel).</li>
          <li>Paste content, or load a labelled synthetic demo scenario below the form.</li>
          <li>Click <strong className="text-ink">Investigate</strong> — then use Act, Transparency, and related Academy learning on the report.</li>
        </ol>
      </section>

      <div className="mx-auto max-w-2xl space-y-4">
        <InvestigationForm loading={loading} apiOnline={apiOnline} onSubmit={handleSubmit} />

        <div aria-live="polite" aria-atomic="true" className="space-y-3">
          {loading ? (
            <StatusBanner tone="info" title="Running deterministic analysis…">
              Text and URL structure only — no remote page fetch.
            </StatusBanner>
          ) : null}
          {error ? (
            <StatusBanner tone="error" title="Investigation could not complete">
              <p>{error}</p>
              {errorDetails.length > 0 ? (
                <ul className="mt-2 list-disc pl-4">
                  {errorDetails.map((d) => (
                    <li key={d}>{d}</li>
                  ))}
                </ul>
              ) : null}
            </StatusBanner>
          ) : null}
          {!loading && !error && report ? (
            <StatusBanner tone="info" title="Previous report available">
              Your latest investigation is still in memory.{" "}
              <button
                type="button"
                className="font-semibold text-emerald underline-offset-2 hover:underline"
                onClick={() => navigate("/report")}
              >
                Open report
              </button>
            </StatusBanner>
          ) : null}
        </div>
      </div>
    </AppShell>
  );
}
