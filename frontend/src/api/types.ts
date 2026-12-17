/** Wire types mirroring backend camelCase JSON (API_CONTRACT.md). */

export type InvestigationMode = "message" | "url";
export type Channel = "sms" | "email" | "chat" | "other";
export type Severity = "info" | "low" | "medium" | "high" | "critical";
export type Confidence = "low" | "medium" | "high";

export type FindingCategory =
  | "urgency"
  | "credential_harvest"
  | "payment_pressure"
  | "impersonation"
  | "suspicious_link"
  | "obfuscation"
  | "too_good_to_be_true"
  | "sensitive_data_request"
  | "other";

export type EvidenceKind = "text_span" | "url_component" | "structural" | "pattern";
export type EvidenceSource = "message" | "url" | "derived";

export interface InvestigationRequest {
  mode: InvestigationMode;
  message?: string;
  url?: string;
  channel?: Channel;
}

export interface Evidence {
  kind: EvidenceKind;
  source: EvidenceSource;
  quote: string;
  start?: number | null;
  end?: number | null;
  urlIndex?: number | null;
  component?: string | null;
  note?: string | null;
}

export interface Finding {
  id: string;
  ruleId: string;
  category: FindingCategory;
  title: string;
  severityHint: Severity;
  confidence: Confidence;
  explanation: string;
  technique: string;
  weight: number;
  evidence: Evidence[];
}

export interface Highlight {
  start: number;
  end: number;
  findingId: string;
  category: FindingCategory;
}

export interface UrlAnalysis {
  raw: string;
  normalized: string;
  parseOk: boolean;
  scheme?: string | null;
  host?: string | null;
  registrableDomain?: string | null;
  path?: string | null;
  queryKeys?: string[];
  flags: string[];
  findings: Finding[];
}

export interface ScoreContribution {
  findingId: string;
  ruleId: string;
  points: number;
}

export interface RiskBreakdown {
  base: number;
  contributions: ScoreContribution[];
  capsApplied: string[];
  finalScore: number;
}

export interface Recommendation {
  id: string;
  priority: number;
  text: string;
}

export interface TechniqueInfo {
  key: string;
  title: string;
  summary: string;
}

export interface InvestigationResponse {
  contractVersion: string;
  investigationId: string;
  analyzedAt: string;
  mode: InvestigationMode;
  input: {
    channel: Channel | null;
    messageLength: number;
    urlProvided: boolean;
  };
  severity: Severity;
  riskScore: number;
  summary: string;
  disclaimer: string;
  highlightEncoding: "unicode-codepoint";
  breakdown: RiskBreakdown;
  findings: Finding[];
  highlights: Highlight[];
  urls: UrlAnalysis[];
  recommendations: Recommendation[];
  techniques: TechniqueInfo[];
}

export interface HealthResponse {
  status: string;
  version: string;
  service: string;
}

export interface ApiErrorDetail {
  field?: string;
  issue?: string;
}

export interface ApiErrorBody {
  error: {
    code: string;
    message: string;
    details?: ApiErrorDetail[];
  };
}

export class ApiClientError extends Error {
  readonly code: string;
  readonly status: number;
  readonly details: ApiErrorDetail[];

  constructor(code: string, message: string, status: number, details: ApiErrorDetail[] = []) {
    super(message);
    this.name = "ApiClientError";
    this.code = code;
    this.status = status;
    this.details = details;
  }
}
