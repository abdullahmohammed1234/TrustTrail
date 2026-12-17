import type { InvestigationResponse, Severity } from "./types";

const SEVERITIES: Severity[] = ["info", "low", "medium", "high", "critical"];

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Defensive check that a successful investigate payload is usable for rendering. */
export function isValidInvestigationResponse(data: unknown): data is InvestigationResponse {
  if (!isObject(data)) return false;
  if (typeof data.investigationId !== "string") return false;
  if (typeof data.riskScore !== "number" || Number.isNaN(data.riskScore)) return false;
  if (typeof data.severity !== "string" || !SEVERITIES.includes(data.severity as Severity)) {
    return false;
  }
  if (typeof data.summary !== "string") return false;
  if (typeof data.disclaimer !== "string") return false;
  if (data.highlightEncoding !== "unicode-codepoint") return false;
  if (!isObject(data.input) || typeof data.input.messageLength !== "number") return false;
  if (!isObject(data.breakdown) || typeof data.breakdown.finalScore !== "number") return false;
  if (!Array.isArray(data.findings)) return false;
  if (!Array.isArray(data.highlights)) return false;
  if (!Array.isArray(data.urls)) return false;
  if (!Array.isArray(data.recommendations)) return false;
  if (!Array.isArray(data.techniques)) return false;
  return true;
}
