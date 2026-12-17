import type { Highlight } from "../api/types";
import { buildHighlightedSegments } from "../lib/codePoints";

interface HighlightViewerProps {
  message: string;
  highlights: Highlight[];
  highlightEncoding: string;
  messageLength: number;
}

export function HighlightViewer({
  message,
  highlights,
  highlightEncoding,
  messageLength,
}: HighlightViewerProps) {
  const segments = buildHighlightedSegments(message, highlights);
  const encodingOk = highlightEncoding === "unicode-codepoint";

  return (
    <section className="panel p-4 sm:p-5" aria-label="Highlighted message evidence">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-display text-lg font-bold text-ink">Evidence in context</h3>
        <p className="font-mono text-[11px] text-mist">
          {encodingOk ? "unicode-codepoint" : highlightEncoding} · {messageLength} code points
        </p>
      </div>
      <p className="mb-3 text-sm text-mist">
        Highlighted spans are mapped from backend Unicode code-point offsets to UTF-16 for display.
        Invalid ranges are skipped.
      </p>
      <div className="rounded-lg border border-line bg-obsidian/60 p-4 font-mono text-sm leading-relaxed whitespace-pre-wrap break-words text-ink">
        {segments.length === 0 ? (
          <span className="text-mist">No highlightable spans for this message.</span>
        ) : (
          segments.map((seg, i) =>
            seg.highlight ? (
              <mark
                key={`${seg.highlight.findingId}-${i}`}
                className={`rounded-sm px-0.5 text-ink ${`mark-${seg.highlight.category}`}`}
                title={seg.highlight.findingId}
              >
                {seg.text}
              </mark>
            ) : (
              <span key={`plain-${i}`}>{seg.text}</span>
            ),
          )
        )}
      </div>
    </section>
  );
}
