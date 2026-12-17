"""Investigation orchestrator."""

from __future__ import annotations

from app.detection.evidence import highlights_from_findings, sanitize_findings
from app.detection.extract_urls import extract_urls
from app.detection.recommendations import build_recommendations
from app.detection.scoring import build_summary, score_findings
from app.detection.techniques import techniques_for_findings
from app.detection.text_rules import run_text_rules
from app.detection.types import Finding, InvestigationResult, RuleContext, UrlAnalysis
from app.detection.url_rules import analyze_url


def _dedupe_findings(findings: list[Finding]) -> list[Finding]:
    """Drop same ruleId with overlapping message text spans; keep first."""
    kept: list[Finding] = []
    for finding in findings:
        skip = False
        span = None
        for ev in finding.evidence:
            if ev.kind == "text_span" and ev.start is not None and ev.end is not None:
                span = (ev.start, ev.end)
                break
        if span is not None:
            for prior in kept:
                if prior.rule_id != finding.rule_id:
                    continue
                for pev in prior.evidence:
                    if pev.kind != "text_span" or pev.start is None or pev.end is None:
                        continue
                    # overlap
                    if span[0] < pev.end and pev.start < span[1]:
                        skip = True
                        break
                if skip:
                    break
        if not skip:
            kept.append(finding)
    return kept


def investigate(
    *,
    mode: str,
    message: str | None,
    url: str | None,
    channel: str | None,
) -> InvestigationResult:
    urls_to_analyze: list[str] = []
    text_findings: list[Finding] = []

    if mode == "message" and message is not None:
        extracted = extract_urls(message)
        urls_to_analyze.extend(extracted)
        if url and url not in urls_to_analyze:
            urls_to_analyze.append(url)
        ctx = RuleContext(channel=channel, urls=list(urls_to_analyze))
        text_findings = run_text_rules(message, ctx)
    elif mode == "url" and url is not None:
        urls_to_analyze.append(url)

    url_analyses: list[UrlAnalysis] = []
    url_findings_flat: list[Finding] = []
    for idx, candidate in enumerate(urls_to_analyze):
        analysis = analyze_url(candidate, url_index=idx)
        url_analyses.append(analysis)
        url_findings_flat.extend(analysis.findings)

    combined = _dedupe_findings(text_findings + url_findings_flat)
    combined = sanitize_findings(combined, message if mode == "message" else None)

    # Re-attach sanitized URL findings into url analyses by id
    by_id = {f.id: f for f in combined}
    for analysis in url_analyses:
        analysis.findings = [by_id[f.id] for f in analysis.findings if f.id in by_id]

    risk_score, severity, breakdown = score_findings(combined)
    highlights = highlights_from_findings(combined) if mode == "message" and message else []
    recommendations = build_recommendations(combined, severity)
    techniques = techniques_for_findings(combined)
    summary = build_summary(severity, combined)

    return InvestigationResult(
        severity=severity,
        risk_score=risk_score,
        breakdown=breakdown,
        findings=combined,
        highlights=highlights,
        urls=url_analyses,
        recommendations=recommendations,
        techniques=techniques,
        summary=summary,
    )
