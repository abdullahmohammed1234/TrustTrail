import { describe, expect, it } from "vitest";
import type { InvestigationResponse } from "../api/types";
import {
  actionCenterAcademyTargetsExist,
  buildActionCenter,
  selectLearningLink,
} from "./actionCenter";

function baseReport(
  overrides: Partial<InvestigationResponse> & {
    findings: InvestigationResponse["findings"];
  },
): InvestigationResponse {
  return {
    contractVersion: "2026-12-16.0",
    investigationId: "t",
    analyzedAt: "2026-12-17T00:00:00Z",
    mode: "message",
    input: { channel: "sms", messageLength: 10, urlProvided: false },
    severity: "high",
    riskScore: 70,
    summary: "Test summary",
    disclaimer: "Disclaimer",
    highlightEncoding: "unicode-codepoint",
    breakdown: { base: 0, contributions: [], capsApplied: [], finalScore: 70 },
    highlights: [],
    urls: [],
    recommendations: [],
    techniques: [],
    ...overrides,
  };
}

describe("actionCenter", () => {
  it("maps credential findings to password-safety actions and academy challenge", () => {
    const report = baseReport({
      findings: [
        {
          id: "c1",
          ruleId: "credential_harvest.login_request",
          category: "credential_harvest",
          title: "Credential requested",
          severityHint: "high",
          confidence: "high",
          explanation: "x",
          technique: "credential_harvesting",
          weight: 22,
          evidence: [{ kind: "text_span", source: "message", quote: "password" }],
        },
        {
          id: "u1",
          ruleId: "urgency.act_now",
          category: "urgency",
          title: "Urgency",
          severityHint: "medium",
          confidence: "medium",
          explanation: "x",
          technique: "urgency",
          weight: 12,
          evidence: [{ kind: "text_span", source: "message", quote: "act now" }],
        },
      ],
    });

    const model = buildActionCenter(report);
    expect(model.steps.some((s) => /password/i.test(s.title))).toBe(true);
    expect(model.steps.some((s) => s.kind === "general")).toBe(true);
    expect(model.learning.href).toContain("/academy/challenge/acct-suspend");
    expect(model.closeout.topFindingTitle).toBe("Credential requested");
    expect(model.checklist.length).toBeGreaterThanOrEqual(4);
  });

  it("does not invent findings for low-signal reports", () => {
    const report = baseReport({
      severity: "info",
      riskScore: 0,
      findings: [],
    });
    const model = buildActionCenter(report);
    expect(model.steps).toHaveLength(1);
    expect(model.steps[0]?.id).toBe("act.general.low_signal");
    expect(model.closeout.topFindingTitle).toBeNull();
    expect(selectLearningLink(report).kind).toBe("safety");
  });

  it("references existing academy challenge ids", () => {
    expect(actionCenterAcademyTargetsExist()).toBe(true);
  });

  it("avoids claiming confirmed malice in action copy", () => {
    const report = baseReport({
      findings: [
        {
          id: "p1",
          ruleId: "payment_pressure.gift_card",
          category: "payment_pressure",
          title: "Gift card",
          severityHint: "high",
          confidence: "high",
          explanation: "x",
          technique: "payment",
          weight: 24,
          evidence: [{ kind: "text_span", source: "message", quote: "gift cards" }],
        },
      ],
    });
    const blob = JSON.stringify(buildActionCenter(report)).toLowerCase();
    expect(blob).not.toMatch(/confirmed malicious|you have been compromised|definitely a scam/);
  });
});
