"""Wire-format helpers and request parsing (camelCase JSON)."""

from __future__ import annotations

from dataclasses import asdict, dataclass, field, is_dataclass
from datetime import datetime, timezone
from typing import Any
from uuid import uuid4
from urllib.parse import urlparse

from flask import current_app

from app.detection.types import InvestigationResult
from app.errors import ApiError

ALLOWED_MODES = {"message", "url"}
ALLOWED_CHANNELS = {"sms", "email", "chat", "other"}
ALLOWED_SCHEMES = {"http", "https"}

DISCLAIMER = (
    "TrustTrail highlights suspicious indicators for educational purposes. "
    "Findings are not confirmation of criminal activity, and TrustTrail does not "
    "fetch or detonate submitted URLs."
)


@dataclass
class InvestigationRequest:
    mode: str
    message: str | None = None
    url: str | None = None
    channel: str | None = None


def _has_null_byte(value: str) -> bool:
    return "\x00" in value


def _is_control_only(value: str) -> bool:
    if not value:
        return True
    return all(ord(ch) < 32 or ord(ch) == 127 for ch in value)


def _validate_http_url(url: str, field_name: str = "url") -> str:
    max_url = int(current_app.config.get("MAX_URL_CHARS", 2048))
    if len(url) > max_url:
        raise ApiError(
            "VALIDATION_ERROR",
            "Invalid investigation request",
            details=[{"field": field_name, "issue": f"must be at most {max_url} characters"}],
        )
    if _has_null_byte(url):
        raise ApiError(
            "VALIDATION_ERROR",
            "Invalid investigation request",
            details=[{"field": field_name, "issue": "must not contain null bytes"}],
        )
    parsed = urlparse(url)
    if parsed.scheme.lower() not in ALLOWED_SCHEMES:
        raise ApiError(
            "VALIDATION_ERROR",
            "Invalid investigation request",
            details=[{"field": field_name, "issue": "scheme must be http or https"}],
        )
    if not parsed.netloc:
        raise ApiError(
            "VALIDATION_ERROR",
            "Invalid investigation request",
            details=[{"field": field_name, "issue": "must include a host"}],
        )
    return url


def parse_investigation_request(payload: Any) -> InvestigationRequest:
    if payload is None or not isinstance(payload, dict):
        raise ApiError(
            "VALIDATION_ERROR",
            "Invalid investigation request",
            details=[{"field": "body", "issue": "JSON object required"}],
        )

    mode = payload.get("mode")
    if mode is None:
        raise ApiError(
            "VALIDATION_ERROR",
            "Invalid investigation request",
            details=[{"field": "mode", "issue": "is required"}],
        )
    if not isinstance(mode, str) or mode not in ALLOWED_MODES:
        raise ApiError(
            "UNSUPPORTED_MODE",
            "Unsupported investigation mode",
            details=[{"field": "mode", "issue": "must be 'message' or 'url'"}],
        )

    channel = payload.get("channel")
    if channel is not None:
        if not isinstance(channel, str) or channel not in ALLOWED_CHANNELS:
            raise ApiError(
                "VALIDATION_ERROR",
                "Invalid investigation request",
                details=[{"field": "channel", "issue": "must be sms, email, chat, or other"}],
            )

    raw_message = payload.get("message")
    raw_url = payload.get("url")

    if raw_message is not None and not isinstance(raw_message, str):
        raise ApiError(
            "VALIDATION_ERROR",
            "Invalid investigation request",
            details=[{"field": "message", "issue": "must be a string"}],
        )
    if raw_url is not None and not isinstance(raw_url, str):
        raise ApiError(
            "VALIDATION_ERROR",
            "Invalid investigation request",
            details=[{"field": "url", "issue": "must be a string"}],
        )

    max_message = int(current_app.config.get("MAX_MESSAGE_CHARS", 8000))
    message: str | None = None
    url: str | None = None

    if mode == "message":
        if raw_message is None:
            raise ApiError(
                "VALIDATION_ERROR",
                "Invalid investigation request",
                details=[{"field": "message", "issue": "is required for mode=message"}],
            )
        message = raw_message.strip()
        if not message:
            raise ApiError(
                "VALIDATION_ERROR",
                "Invalid investigation request",
                details=[{"field": "message", "issue": "must not be empty"}],
            )
        if _has_null_byte(message):
            raise ApiError(
                "VALIDATION_ERROR",
                "Invalid investigation request",
                details=[{"field": "message", "issue": "must not contain null bytes"}],
            )
        if _is_control_only(message):
            raise ApiError(
                "VALIDATION_ERROR",
                "Invalid investigation request",
                details=[{"field": "message", "issue": "must contain visible text"}],
            )
        if len(message) > max_message:
            raise ApiError(
                "VALIDATION_ERROR",
                "Invalid investigation request",
                details=[{"field": "message", "issue": f"must be at most {max_message} characters"}],
            )
        if raw_url is not None and raw_url.strip():
            url = _validate_http_url(raw_url.strip(), "url")
    else:
        # mode == url
        if raw_message is not None and str(raw_message).strip():
            raise ApiError(
                "VALIDATION_ERROR",
                "Invalid investigation request",
                details=[{"field": "message", "issue": "must be omitted or empty for mode=url"}],
            )
        if raw_url is None or not str(raw_url).strip():
            raise ApiError(
                "VALIDATION_ERROR",
                "Invalid investigation request",
                details=[{"field": "url", "issue": "is required for mode=url"}],
            )
        url = _validate_http_url(str(raw_url).strip(), "url")

    return InvestigationRequest(mode=mode, message=message, url=url, channel=channel)


def _to_camel_dict(obj: Any) -> Any:
    if is_dataclass(obj):
        return _to_camel_dict(asdict(obj))
    if isinstance(obj, dict):
        out: dict[str, Any] = {}
        for key, value in obj.items():
            parts = key.split("_")
            camel = parts[0] + "".join(p.title() for p in parts[1:])
            out[camel] = _to_camel_dict(value)
        return out
    if isinstance(obj, list):
        return [_to_camel_dict(item) for item in obj]
    return obj


def build_investigation_response(
    *,
    mode: str,
    channel: str | None,
    message_length: int,
    url_provided: bool,
    result: InvestigationResult,
) -> dict[str, Any]:
    payload = {
        "contractVersion": current_app.config.get("CONTRACT_VERSION", "2026-12-16.0"),
        "investigationId": str(uuid4()),
        "analyzedAt": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "mode": mode,
        "input": {
            "channel": channel,
            "messageLength": message_length,
            "urlProvided": url_provided,
        },
        "severity": result.severity,
        "riskScore": result.risk_score,
        "summary": result.summary,
        "disclaimer": current_app.config.get("DISCLAIMER", DISCLAIMER),
        "highlightEncoding": "unicode-codepoint",
        "breakdown": _to_camel_dict(result.breakdown),
        "findings": [_to_camel_dict(f) for f in result.findings],
        "highlights": [_to_camel_dict(h) for h in result.highlights],
        "urls": [_to_camel_dict(u) for u in result.urls],
        "recommendations": [_to_camel_dict(r) for r in result.recommendations],
        "techniques": [_to_camel_dict(t) for t in result.techniques],
    }
    return payload
