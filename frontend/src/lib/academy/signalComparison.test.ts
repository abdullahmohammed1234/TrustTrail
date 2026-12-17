import { describe, expect, it } from "vitest";
import type { InvestigationResponse } from "../../api/types";
import { getChallenge } from "./challenges";
import { buildSignalComparison } from "./signalComparison";

const challenge = getChallenge("acct-suspend")!;

function reportWith(categories: Array<"credential_harvest" | "urgency" | "suspicious_link">): InvestigationResponse {
  return {
    contractVersion: "x",
    investigationId: "t",
    analyzedAt: "t",
    mode: "message",
    input: { channel: "sms", messageLength: 1, urlProvided: false },
    severity: "high",
    riskScore: 80,
    summary: "s",
    disclaimer: "d",
    highlightEncoding: "unicode-codepoint",
    breakdown: { base: 0, contributions: [], capsApplied: [], finalScore: 80 },
    findings: categories.map((category, i) => ({
      id: `${category}-${i}`,
      ruleId: `${category}.rule`,
      category,
      title: category,
      severityHint: "high",
      confidence: "high",
      explanation: "e",
      technique: "t",
      weight: 10,
      evidence: [{ kind: "text_span", source: "message", quote: "q" }],
    })),
    highlights: [],
    urls: [],
    recommendations: [],
    techniques: [],
  };
}

describe("buildSignalComparison", () => {
  it("classifies correct, missed, and distractor selections", () => {
    const result = buildSignalComparison(
      challenge,
      ["credential-ask", "polite-tone"],
      reportWith(["credential_harvest"]),
    );
    expect(result.summary.correct).toBe(1);
    expect(result.summary.missed).toBeGreaterThan(0);
    expect(result.summary.distractors).toBe(1);
    const distractor = result.learnerRows.find((r) => r.status === "distractor");
    expect(distractor?.indicator.id).toBe("polite-tone");
  });

  it("marks informational overlap without claiming validation", () => {
    const result = buildSignalComparison(
      challenge,
      ["credential-ask"],
      reportWith(["credential_harvest"]),
    );
    const row = result.learnerRows.find((r) => r.indicator.id === "credential-ask");
    expect(row?.overlapsEngine).toBe(true);
    expect(result.learningBlurb.toLowerCase()).toMatch(
      /informational|does not validate|does not grade/,
    );
  });

  it("supports engine-unavailable comparison for pedagogy only", () => {
    const result = buildSignalComparison(challenge, ["credential-ask"], null);
    expect(result.summary.engineFindings).toBe(0);
    expect(result.engineRows).toHaveLength(0);
    expect(result.learningBlurb).toMatch(/engine comparison appears/i);
  });

  it("does not invent engine rows", () => {
    const result = buildSignalComparison(challenge, ["credential-ask"], reportWith([]));
    expect(result.engineRows).toHaveLength(0);
  });
});
