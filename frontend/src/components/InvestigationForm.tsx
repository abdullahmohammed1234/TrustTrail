import { useId, useState } from "react";
import type { FormEvent } from "react";
import type { Channel, InvestigationMode } from "../api/types";
import { EXAMPLE_SCENARIOS, MAX_MESSAGE_CHARS, MAX_URL_CHARS } from "../lib/examples";

export interface FormSubmitPayload {
  mode: InvestigationMode;
  message?: string;
  url?: string;
  channel?: Channel;
}

interface InvestigationFormProps {
  loading: boolean;
  apiOnline: boolean | null;
  onSubmit: (payload: FormSubmitPayload) => void;
}

const CHANNELS: Channel[] = ["sms", "email", "chat", "other"];

export function InvestigationForm({ loading, apiOnline, onSubmit }: InvestigationFormProps) {
  const messageId = useId();
  const urlId = useId();
  const channelId = useId();
  const errorId = useId();
  const [mode, setMode] = useState<InvestigationMode>("message");
  const [message, setMessage] = useState("");
  const [url, setUrl] = useState("");
  const [channel, setChannel] = useState<Channel | "">("sms");
  const [localError, setLocalError] = useState<string | null>(null);

  function loadExample(id: string) {
    const example = EXAMPLE_SCENARIOS.find((e) => e.id === id);
    if (!example) return;
    setMode(example.mode);
    setMessage(example.message ?? "");
    setUrl(example.url ?? "");
    setChannel(example.channel ?? "");
    setLocalError(null);
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setLocalError(null);

    if (mode === "message") {
      const trimmed = message.trim();
      if (!trimmed) {
        setLocalError("Enter a message to investigate.");
        return;
      }
      if (trimmed.length > MAX_MESSAGE_CHARS) {
        setLocalError(`Message must be at most ${MAX_MESSAGE_CHARS} characters.`);
        return;
      }
      onSubmit({
        mode: "message",
        message: trimmed,
        channel: channel || undefined,
      });
      return;
    }

    const trimmedUrl = url.trim();
    if (!trimmedUrl) {
      setLocalError("Enter a URL to investigate.");
      return;
    }
    if (trimmedUrl.length > MAX_URL_CHARS) {
      setLocalError(`URL must be at most ${MAX_URL_CHARS} characters.`);
      return;
    }
    if (!/^https?:\/\//i.test(trimmedUrl)) {
      setLocalError("URL must start with http:// or https://.");
      return;
    }
    onSubmit({
      mode: "url",
      url: trimmedUrl,
      channel: channel || undefined,
    });
  }

  const disabled = loading || apiOnline === false;

  return (
    <form
      className="panel p-4 sm:p-6"
      onSubmit={handleSubmit}
      noValidate
      aria-busy={loading}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <fieldset>
          <legend className="sr-only">Investigation mode</legend>
          <div className="inline-flex rounded-full border border-line bg-obsidian/50 p-1">
            {(["message", "url"] as const).map((m) => (
              <button
                key={m}
                type="button"
                className={`rounded-full px-4 py-1.5 text-sm font-semibold capitalize transition ${
                  mode === m
                    ? "bg-emerald text-obsidian"
                    : "text-mist hover:text-ink"
                }`}
                aria-pressed={mode === m}
                onClick={() => {
                  setMode(m);
                  setLocalError(null);
                }}
              >
                {m}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="flex items-center gap-2 text-sm text-mist">
          <label htmlFor={channelId}>Channel</label>
          <select
            id={channelId}
            className="rounded-lg border border-line bg-charcoal px-2 py-1.5 text-ink"
            value={channel}
            onChange={(e) => setChannel(e.target.value as Channel | "")}
            disabled={loading}
          >
            <option value="">Optional</option>
            {CHANNELS.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      {mode === "message" ? (
        <div className="mt-4">
          <label htmlFor={messageId} className="text-sm font-medium text-ink">
            Suspicious message
          </label>
          <textarea
            id={messageId}
            className="mt-2 min-h-32 w-full resize-y rounded-xl border border-line bg-obsidian/70 px-3 py-3 text-sm leading-relaxed text-ink placeholder:text-mist/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald sm:min-h-36"
            placeholder="Paste an SMS, email body, or chat message…"
            value={message}
            maxLength={MAX_MESSAGE_CHARS}
            onChange={(e) => setMessage(e.target.value)}
            disabled={loading}
            aria-invalid={Boolean(localError)}
            aria-describedby={localError ? errorId : undefined}
          />
          <div className="mt-1 flex flex-col gap-1 text-xs text-mist sm:flex-row sm:justify-between">
            <span>Not stored. Analyzed in memory only.</span>
            <span className="font-mono tabular-nums">
              {message.trim().length}/{MAX_MESSAGE_CHARS}
            </span>
          </div>
        </div>
      ) : (
        <div className="mt-4">
          <label htmlFor={urlId} className="text-sm font-medium text-ink">
            Suspicious URL
          </label>
          <input
            id={urlId}
            type="url"
            className="mt-2 w-full rounded-xl border border-line bg-obsidian/70 px-3 py-3 font-mono text-sm text-ink break-all placeholder:text-mist/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald"
            placeholder="https://…"
            value={url}
            maxLength={MAX_URL_CHARS}
            onChange={(e) => setUrl(e.target.value)}
            disabled={loading}
            autoComplete="off"
            spellCheck={false}
            aria-invalid={Boolean(localError)}
            aria-describedby={localError ? errorId : undefined}
          />
          <p className="mt-1 text-xs text-mist">
            Structural analysis only — TrustTrail never visits submitted URLs.
          </p>
        </div>
      )}

      <div className="mt-4">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-mist" id="examples-label">
          Demo scenarios
        </p>
        <p className="mt-1 text-xs text-mist">
          Synthetic student cases. Loading fills the form; Investigate always calls the live API.
        </p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2" role="group" aria-labelledby="examples-label">
          {EXAMPLE_SCENARIOS.map((ex) => (
            <button
              key={ex.id}
              type="button"
              className="rounded-xl border border-line bg-slate-panel/60 px-3 py-2.5 text-left transition hover:border-emerald/40"
              onClick={() => loadExample(ex.id)}
              disabled={loading}
              aria-label={`Load example: ${ex.title}. ${ex.description}`}
            >
              <span className="block text-xs font-semibold text-ink">{ex.title}</span>
              <span className="mt-1 block text-[11px] leading-snug text-mist">{ex.description}</span>
            </button>
          ))}
        </div>
      </div>

      {localError ? (
        <p id={errorId} className="mt-4 text-sm text-red" role="alert">
          {localError}
        </p>
      ) : null}

      {apiOnline === false ? (
        <p className="mt-4 text-sm text-amber" role="status">
          Backend API is unreachable. Start the Flask server or check VITE_API_BASE_URL.
        </p>
      ) : null}

      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <button
          type="submit"
          disabled={disabled}
          className="rounded-full bg-emerald px-5 py-2.5 text-sm font-bold text-obsidian transition hover:bg-emerald-dim disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Investigating…" : "Investigate"}
        </button>
        <p className="text-xs text-mist">
          Heuristic indicators only — never treated as confirmed malice.
        </p>
      </div>
    </form>
  );
}
