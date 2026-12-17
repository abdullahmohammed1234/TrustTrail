import { useEffect, useState } from "react";
import { checkHealth, investigate } from "./api/client";
import { ApiClientError } from "./api/types";
import type { InvestigationResponse } from "./api/types";
import { Header } from "./components/Header";
import { InvestigationForm } from "./components/InvestigationForm";
import type { FormSubmitPayload } from "./components/InvestigationForm";
import { InvestigationReport } from "./components/InvestigationReport";
import { StatusBanner } from "./components/StatusBanner";

export default function App() {
  const [apiOnline, setApiOnline] = useState<boolean | null>(null);
  const [apiVersion, setApiVersion] = useState<string | undefined>();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errorDetails, setErrorDetails] = useState<string[]>([]);
  const [report, setReport] = useState<InvestigationResponse | null>(null);
  const [analyzedMessage, setAnalyzedMessage] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    checkHealth(controller.signal)
      .then((health) => {
        setApiOnline(health.status === "ok");
        setApiVersion(health.version);
      })
      .catch((err: unknown) => {
        // Ignore intentional aborts from effect cleanup / StrictMode remounts.
        if (err instanceof DOMException && err.name === "AbortError") return;
        if (err instanceof ApiClientError && err.code === "NETWORK_ERROR") {
          // fetch aborts can surface as our NETWORK_ERROR wrapper
        }
        if (controller.signal.aborted) return;
        setApiOnline(false);
      });
    return () => controller.abort();
  }, []);

  async function handleSubmit(payload: FormSubmitPayload) {
    setLoading(true);
    setError(null);
    setErrorDetails([]);
    setReport(null);
    setAnalyzedMessage(payload.mode === "message" ? (payload.message ?? null) : null);

    try {
      const result = await investigate({
        mode: payload.mode,
        message: payload.message,
        url: payload.url,
        channel: payload.channel,
      });
      setReport(result);
      setApiOnline(true);
    } catch (err) {
      if (err instanceof ApiClientError) {
        setError(err.message);
        setErrorDetails(
          (err.details ?? [])
            .map((d) => [d.field, d.issue].filter(Boolean).join(": "))
            .filter(Boolean),
        );
        if (err.code === "NETWORK_ERROR") {
          setApiOnline(false);
        }
      } else {
        setError("An unexpected client error occurred.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <Header apiOnline={apiOnline} apiVersion={apiVersion} />

      <main id="main-content" className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10" tabIndex={-1}>
        <section className="mb-6 max-w-3xl animate-fade-up sm:mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald">
            Student digital investigation
          </p>
          <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-5xl">
            TrustTrail
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-mist sm:text-lg">
            Investigate suspicious messages and URLs with explainable, evidence-backed indicators.
            TrustTrail does not store submissions, does not visit links, and does not claim
            confirmed malice.
          </p>
        </section>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:items-start">
          <div className="space-y-4">
            <InvestigationForm
              loading={loading}
              apiOnline={apiOnline}
              onSubmit={handleSubmit}
            />
            <div aria-live="polite" aria-atomic="true" className="space-y-4">
              {loading ? (
                <StatusBanner tone="info" title="Running deterministic analysis…">
                  Rules evaluate text and URL structure only. No remote page fetch.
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
              {!loading && !error && !report ? (
                <StatusBanner tone="info" title="Awaiting investigation">
                  Load an example or paste content, then choose Investigate. Results appear here with
                  evidence and recommendations.
                </StatusBanner>
              ) : null}
            </div>
          </div>

          <div aria-live="polite">
            {report ? (
              <InvestigationReport report={report} analyzedMessage={analyzedMessage} />
            ) : (
              <div className="panel flex min-h-48 items-center justify-center p-6 text-center text-sm text-mist sm:min-h-64">
                Results will render in this panel after a successful investigation.
              </div>
            )}
          </div>
        </div>
      </main>

      <footer className="border-t border-line/70 px-4 py-6 text-center text-xs text-mist">
        TrustTrail · heuristic investigation for education · no message storage · no URL visitation
      </footer>
    </div>
  );
}
