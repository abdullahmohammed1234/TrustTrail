import { describe, expect, it } from "vitest";
import type { InvestigationResponse } from "../api/types";
import { buildEvidenceImpactTrail } from "./evidenceImpactTrail";

function reportWith(
  findings: InvestigationResponse["findings"],
): InvestigationResponse {
  return {
    contractVersion: "t",
    investigationId: "t",
    analyzedAt: "t",
    mode: "message",
    input: { channel: "sms", messageLength: 10, urlProvided: false },
    severity: "high",
    riskScore: 70,
    summary: "s",
    disclaimer: "d",
    highlightEncoding: "unicode-codepoint",
    breakdown: { base: 0, contributions: [], capsApplied: [], finalScore: 70 },
    findings,
    highlights: [],
    urls: [],
    recommendations: [],
    techniques: [],
  };
}

describe("buildEvidenceImpactTrail", () => {
  it("returns honest empty state when report is null", () => {
    const model = buildEvidenceImpactTrail(null);
    expect(model.steps).toHaveLength(0);
    expect(model.emptyReason).toMatch(/no investigation result/i);
  });

  it("returns empty trail when API findings are empty", () => {
    const model = buildEvidenceImpactTrail(reportWith([]));
    expect(model.steps).toHaveLength(0);
    expect(model.emptyReason).toMatch(/no findings were returned/i);
    expect(model.emptyReason?.toLowerCase()).toContain("not a safety guarantee");
  });

  it("builds steps only from real findings and keeps observed vs interpretation separate", () => {
    const model = buildEvidenceImpactTrail(
      reportWith([
        {
          id: "f1",
          ruleId: "payment_pressure.gift",
          category: "payment_pressure",
          title: "Gift-card payment pressure",
          severityHint: "high",
          confidence: "high",
          explanation: "Asks for gift cards",
          technique: "payment",
          weight: 20,
          evidence: [
            { kind: "text_span", source: "message", quote: "gift cards", start: 0, end: 10 },
          ],
        },
      ]),
    );
    expect(model.steps).toHaveLength(1);
    const step = model.steps[0]!;
    expect(step.observedSignal).toMatch(/gift cards/i);
    expect(step.possibleTechnique.toLowerCase()).toMatch(/irreversible|gift/);
    expect(step.possibleStudentImpact.toLowerCase()).toMatch(/financial/);
    expect(step.safeResponse.toLowerCase()).toMatch(/refuse|official/);
    expect(step.observedSignal).not.toBe(step.possibleTechnique);
  });

  it("does not invent steps beyond returned findings", () => {
    const model = buildEvidenceImpactTrail(
      reportWith([
        {
          id: "only",
          ruleId: "urgency.act_now",
          category: "urgency",
          title: "Urgency language",
          severityHint: "medium",
          confidence: "medium",
          explanation: "Deadline pressure",
          technique: "urgency",
          weight: 10,
          evidence: [{ kind: "text_span", source: "message", quote: "24 hours" }],
        },
      ]),
    );
    expect(model.steps).toHaveLength(1);
    expect(model.steps[0]!.findingId).toBe("only");
  });

  it("orders steps by finding weight descending", () => {
    const model = buildEvidenceImpactTrail(
      reportWith([
        {
          id: "low",
          ruleId: "u",
          category: "urgency",
          title: "Urgency",
          severityHint: "low",
          confidence: "low",
          explanation: "e",
          technique: "t",
          weight: 5,
          evidence: [{ kind: "text_span", source: "message", quote: "soon" }],
        },
        {
          id: "high",
          ruleId: "c",
          category: "credential_harvest",
          title: "Credential ask",
          severityHint: "high",
          confidence: "high",
          explanation: "e",
          technique: "t",
          weight: 22,
          evidence: [{ kind: "text_span", source: "message", quote: "password" }],
        },
      ]),
    );
    expect(model.steps.map((s) => s.findingId)).toEqual(["high", "low"]);
  });
});
