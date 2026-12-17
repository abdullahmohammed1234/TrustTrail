/**
 * Convert backend Unicode code-point offsets to JavaScript UTF-16 offsets.
 * Never pass API offsets directly to String.slice / substring.
 */

export interface Utf16Range {
  start: number;
  end: number;
}

export function codePointLength(text: string): number {
  return Array.from(text).length;
}

/**
 * Build a table: codePointIndex -> UTF-16 index.
 * Length is codePointLength + 1 (end sentinel).
 */
export function buildCodePointToUtf16Table(text: string): number[] {
  const table: number[] = [0];
  let utf16 = 0;
  for (const ch of text) {
    utf16 += ch.length; // 1 for BMP, 2 for astral (surrogate pair)
    table.push(utf16);
  }
  return table;
}

/**
 * Map inclusive-start / exclusive-end code-point range to UTF-16 indices.
 * Returns null for invalid ranges (never clamps).
 */
export function codePointRangeToUtf16(
  text: string,
  start: number,
  end: number,
  table?: number[],
): Utf16Range | null {
  if (!Number.isInteger(start) || !Number.isInteger(end)) return null;
  if (start < 0 || end < 0 || start >= end) return null;

  const map = table ?? buildCodePointToUtf16Table(text);
  const cpLen = map.length - 1;
  if (end > cpLen) return null;

  const utf16Start = map[start];
  const utf16End = map[end];
  if (utf16Start === undefined || utf16End === undefined) return null;
  if (utf16Start >= utf16End) return null;
  if (utf16End > text.length) return null;

  return { start: utf16Start, end: utf16End };
}

export function sliceByCodePoints(text: string, start: number, end: number): string | null {
  const range = codePointRangeToUtf16(text, start, end);
  if (!range) return null;
  return text.slice(range.start, range.end);
}

export interface HighlightInput {
  start: number;
  end: number;
  findingId: string;
  category: string;
}

export interface TextSegment {
  text: string;
  highlight?: HighlightInput;
}

/**
 * Split message into plain/highlighted segments using code-point offsets.
 * Invalid ranges are skipped (not clamped).
 */
export function buildHighlightedSegments(
  message: string,
  highlights: HighlightInput[],
): TextSegment[] {
  if (!message) return [];
  const table = buildCodePointToUtf16Table(message);
  const valid = highlights
    .map((h) => {
      const range = codePointRangeToUtf16(message, h.start, h.end, table);
      if (!range) return null;
      return { ...h, utf16Start: range.start, utf16End: range.end };
    })
    .filter((h): h is NonNullable<typeof h> => h !== null)
    .sort((a, b) => a.utf16Start - b.utf16Start || a.utf16End - b.utf16End);

  const segments: TextSegment[] = [];
  let cursor = 0;

  for (const h of valid) {
    if (h.utf16Start < cursor) {
      // Overlap with previous — skip rather than mis-highlight.
      continue;
    }
    if (h.utf16Start > cursor) {
      segments.push({ text: message.slice(cursor, h.utf16Start) });
    }
    segments.push({
      text: message.slice(h.utf16Start, h.utf16End),
      highlight: {
        start: h.start,
        end: h.end,
        findingId: h.findingId,
        category: h.category,
      },
    });
    cursor = h.utf16End;
  }

  if (cursor < message.length) {
    segments.push({ text: message.slice(cursor) });
  }

  return segments;
}
