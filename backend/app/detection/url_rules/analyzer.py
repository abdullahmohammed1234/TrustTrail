"""URL analyzer orchestrator — never fetches remote content."""

from __future__ import annotations

from app.detection.types import UrlAnalysis
from app.detection.url_rules.structure import analyze_structure


def analyze_url(raw_url: str, url_index: int = 0) -> UrlAnalysis:
    meta, findings = analyze_structure(raw_url, url_index=url_index)
    return UrlAnalysis(
        raw=meta["raw"],
        normalized=meta["normalized"],
        parse_ok=meta["parse_ok"],
        scheme=meta.get("scheme"),
        host=meta.get("host"),
        registrable_domain=meta.get("registrable_domain"),
        path=meta.get("path"),
        query_keys=meta.get("query_keys") or [],
        flags=meta.get("flags") or [],
        findings=findings,
    )
