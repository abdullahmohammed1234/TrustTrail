"""Extract URLs from message text without network access."""

from __future__ import annotations

import re
from urllib.parse import urlparse

# Conservative extractor: scheme URLs and www. hosts.
_URL_RE = re.compile(
    r"(?i)\b("
    r"(?:https?://|www\.)"
    r"[^\s<>\"']+"
    r")"
)

_TRAILING_PUNCT = ".,;:!?)]}\"'"


def _trim_url(candidate: str) -> str:
    while candidate and candidate[-1] in _TRAILING_PUNCT:
        candidate = candidate[:-1]
    return candidate


def extract_urls(text: str) -> list[str]:
    found: list[str] = []
    seen: set[str] = set()
    for match in _URL_RE.finditer(text):
        raw = _trim_url(match.group(1))
        if raw.lower().startswith("www."):
            raw = "http://" + raw
        parsed = urlparse(raw)
        if parsed.scheme.lower() not in {"http", "https", "javascript", "data"}:
            continue
        if raw not in seen:
            seen.add(raw)
            found.append(raw)
    return found


def find_url_spans(text: str) -> list[tuple[int, int, str]]:
    """Return (start, end, url) code-point spans for extracted http(s)/www URLs."""
    spans: list[tuple[int, int, str]] = []
    for match in _URL_RE.finditer(text):
        raw_match = match.group(1)
        trimmed = _trim_url(raw_match)
        # Adjust end if trailing punct was stripped.
        end = match.start(1) + len(trimmed)
        start = match.start(1)
        url = trimmed
        if url.lower().startswith("www."):
            url = "http://" + url
        spans.append((start, end, url))
    return spans
