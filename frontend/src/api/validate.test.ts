import { describe, expect, it } from "vitest";
import { isValidInvestigationResponse } from "./validate";

const base = {
  contractVersion: "2026-12-16.0",
  investigationId: "id",
  analyzedAt: "2026-12-17T00:00:00Z",
  mode: "message",
  input: { channel: "sms", messageLength: 3, urlProvided: false },
  severity: "info",
  riskScore: 0,
  summary: "ok",
  disclaimer: "disclaimer",
  highlightEncoding: "unicode-codepoint",
  breakdown: { base: 0, contributions: [], capsApplied: [], finalScore: 0 },
  findings: [],
  highlights: [],
  urls: [],
  recommendations: [],
  techniques: [],
};

describe("isValidInvestigationResponse", () => {
  it("accepts a complete payload", () => {
    expect(isValidInvestigationResponse(base)).toBe(true);
  });

  it("rejects missing arrays or wrong encoding", () => {
    expect(isValidInvestigationResponse({ ...base, findings: undefined })).toBe(false);
    expect(isValidInvestigationResponse({ ...base, highlightEncoding: "utf16" })).toBe(false);
    expect(isValidInvestigationResponse({ ...base, severity: "extreme" })).toBe(false);
    expect(isValidInvestigationResponse(null)).toBe(false);
  });
});
