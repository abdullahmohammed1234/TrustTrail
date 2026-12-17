import { describe, expect, it } from "vitest";
import {
  buildHighlightedSegments,
  codePointLength,
  codePointRangeToUtf16,
  sliceByCodePoints,
} from "./codePoints";

describe("codePoints", () => {
  it("counts astral emoji as one code point", () => {
    const text = "🚨URGENT";
    expect(codePointLength(text)).toBe(7);
    expect(text.length).toBe(8); // UTF-16 units
  });

  it("converts emoji-prefixed ranges to correct UTF-16 slices", () => {
    const text = "🚨 Act now";
    // code points: 🚨(0) space(1) A(2) c(3) t(4) ...
    const range = codePointRangeToUtf16(text, 2, 5);
    expect(range).not.toBeNull();
    expect(text.slice(range!.start, range!.end)).toBe("Act");
    expect(sliceByCodePoints(text, 2, 5)).toBe("Act");
  });

  it("handles accented characters with 1:1 BMP mapping", () => {
    const text = "vérification password";
    const start = Array.from(text).indexOf("p");
    const end = start + "password".length;
    expect(sliceByCodePoints(text, start, end)).toBe("password");
  });

  it("handles mixed-language text", () => {
    const text = "通知 act now 请";
    const cps = Array.from(text);
    const start = cps.indexOf("a");
    const end = start + 3;
    expect(sliceByCodePoints(text, start, end)).toBe("act");
  });

  it("rejects invalid ranges instead of clamping", () => {
    const text = "hello";
    expect(codePointRangeToUtf16(text, -1, 2)).toBeNull();
    expect(codePointRangeToUtf16(text, 3, 2)).toBeNull();
    expect(codePointRangeToUtf16(text, 0, 99)).toBeNull();
    expect(codePointRangeToUtf16(text, 1.5, 2)).toBeNull();
  });

  it("skips invalid highlights in segment builder", () => {
    const text = "🚨 password";
    const segments = buildHighlightedSegments(text, [
      { start: 0, end: 500, findingId: "bad", category: "urgency" },
      { start: 2, end: 10, findingId: "ok", category: "credential_harvest" },
    ]);
    const highlighted = segments.filter((s) => s.highlight);
    expect(highlighted).toHaveLength(1);
    expect(highlighted[0]?.text).toBe("password");
  });

  it("skips overlapping highlights rather than double-marking", () => {
    const text = "abcdefghij";
    const segments = buildHighlightedSegments(text, [
      { start: 0, end: 5, findingId: "a", category: "urgency" },
      { start: 3, end: 8, findingId: "b", category: "credential_harvest" },
    ]);
    const highlighted = segments.filter((s) => s.highlight);
    expect(highlighted).toHaveLength(1);
    expect(highlighted[0]?.text).toBe("abcde");
  });
});

