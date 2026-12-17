"""Detection engine shared types."""

from __future__ import annotations

from dataclasses import dataclass, field
from typing import Literal

Severity = Literal["info", "low", "medium", "high", "critical"]
Confidence = Literal["low", "medium", "high"]
EvidenceKind = Literal["text_span", "url_component", "structural", "pattern"]
EvidenceSource = Literal["message", "url", "derived"]

FindingCategory = Literal[
    "urgency",
    "credential_harvest",
    "payment_pressure",
    "impersonation",
    "suspicious_link",
    "obfuscation",
    "too_good_to_be_true",
    "sensitive_data_request",
    "other",
]


@dataclass
class Evidence:
    kind: EvidenceKind
    source: EvidenceSource
    quote: str
    start: int | None = None
    end: int | None = None
    url_index: int | None = None
    component: str | None = None
    note: str | None = None


@dataclass
class Finding:
    id: str
    rule_id: str
    category: FindingCategory
    title: str
    severity_hint: Severity
    confidence: Confidence
    explanation: str
    technique: str
    weight: float
    evidence: list[Evidence] = field(default_factory=list)


@dataclass
class Highlight:
    start: int
    end: int
    finding_id: str
    category: FindingCategory


@dataclass
class UrlAnalysis:
    raw: str
    normalized: str
    parse_ok: bool
    scheme: str | None = None
    host: str | None = None
    registrable_domain: str | None = None
    path: str | None = None
    query_keys: list[str] = field(default_factory=list)
    flags: list[str] = field(default_factory=list)
    findings: list[Finding] = field(default_factory=list)


@dataclass
class ScoreContribution:
    finding_id: str
    rule_id: str
    points: float


@dataclass
class RiskBreakdown:
    base: float
    contributions: list[ScoreContribution]
    caps_applied: list[str]
    final_score: int


@dataclass
class Recommendation:
    id: str
    priority: int
    text: str


@dataclass
class TechniqueInfo:
    key: str
    title: str
    summary: str


@dataclass
class InvestigationResult:
    severity: Severity
    risk_score: int
    breakdown: RiskBreakdown
    findings: list[Finding]
    highlights: list[Highlight]
    urls: list[UrlAnalysis]
    recommendations: list[Recommendation]
    techniques: list[TechniqueInfo]
    summary: str


@dataclass
class RuleContext:
    channel: str | None = None
    urls: list[str] = field(default_factory=list)
