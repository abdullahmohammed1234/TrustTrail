import { describe, expect, it } from "vitest";
import { buildEvidenceImpactTrail } from "./evidenceImpactTrail";
import { buildManipulationMap } from "./manipulationMap";
import type { InvestigationResponse } from "../api/types";

function reportWithFindings(
  findings: InvestigationResponse["findings"],
): InvestigationResponse {
  return {
    contractVersion: "2026-12-16.0",
    investigationId: "map-test",
    analyzedAt: "2026-12-17T00:00:00Z",
    mode: "message",
    input: { channel: "email", messageLength: 20, urlProvided: false },
    severity: "high",
    riskScore: 60,
    summary: "test",
    disclaimer: "test",
    highlightEncoding: "unicode-codepoint",
    breakdown: { base: 0, contributions: [], capsApplied: [], finalScore: 60 },
    findings,
    highlights: [],
    urls: [],
    recommendations: [],
    techniques: [],
  };
}

describe("buildManipulationMap", () => {
  it("returns empty state when trail is empty", () => {
    const trail = buildEvidenceImpactTrail(null);
    const map = buildManipulationMap(trail);
    expect(map.emptyReason).toBeTruthy();
    expect(map.techniques).toHaveLength(0);
  });

  it("groups multiple findings that share a category technique into one cluster", () => {
    const trail = buildEvidenceImpactTrail(
      reportWithFindings([
        {
          id: "payment_pressure.gift#0",
          ruleId: "payment_pressure.gift",
          category: "payment_pressure",
          title: "Gift-card payment pressure",
          severityHint: "high",
          confidence: "high",
          explanation: "gift cards",
          technique: "payment",
          weight: 20,
          evidence: [{ kind: "text_span", source: "message", start: 0, end: 4, quote: "gift" }],
        },
        {
          id: "payment_pressure.wire#0",
          ruleId: "payment_pressure.wire",
          category: "payment_pressure",
          title: "Wire payment pressure",
          severityHint: "high",
          confidence: "medium",
          explanation: "wire",
          technique: "payment",
          weight: 18,
          evidence: [{ kind: "text_span", source: "message", start: 5, end: 9, quote: "wire" }],
        },
        {
          id: "urgency.deadline#0",
          ruleId: "urgency.deadline",
          category: "urgency",
          title: "Artificial urgency",
          severityHint: "medium",
          confidence: "high",
          explanation: "deadline",
          technique: "urgency",
          weight: 12,
          evidence: [{ kind: "text_span", source: "message", start: 10, end: 14, quote: "24hr" }],
        },
      ]),
    );

    const map = buildManipulationMap(trail);
    expect(map.emptyReason).toBeNull();
    expect(map.evidence).toHaveLength(3);
    // payment_pressure findings share CATEGORY_IMPACT technique text → one cluster
    const paymentCluster = map.techniques.find((t) => t.category === "payment_pressure");
    expect(paymentCluster?.evidenceIds).toHaveLength(2);
    expect(paymentCluster?.consequenceIds.length).toBeGreaterThanOrEqual(2);
    expect(map.edges.some((e) => e.kind === "evidence-to-technique")).toBe(true);
    expect(map.readableSummary.toLowerCase()).toContain("observed");
  });
});
