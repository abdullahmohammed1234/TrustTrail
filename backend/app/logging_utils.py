"""Safe logging helpers that never accept message bodies."""

from __future__ import annotations

import logging
from typing import Any


FORBIDDEN_LOG_KEYS = frozenset(
    {
        "message",
        "body",
        "payload",
        "text",
        "content",
        "raw_message",
        "submission",
    }
)


def safe_log_extra(**kwargs: Any) -> dict[str, Any]:
    """Filter kwargs so submitted content keys cannot be logged."""
    cleaned: dict[str, Any] = {}
    for key, value in kwargs.items():
        if key.lower() in FORBIDDEN_LOG_KEYS:
            continue
        if isinstance(value, str) and len(value) > 500:
            # Avoid accidental large string dumps (e.g. full URLs with secrets).
            cleaned[key] = f"<omitted len={len(value)}>"
            continue
        cleaned[key] = value
    return cleaned


def log_investigation_event(
    logger: logging.Logger,
    *,
    investigation_id: str | None = None,
    mode: str | None = None,
    message_length: int | None = None,
    error_code: str | None = None,
    level: int = logging.INFO,
) -> None:
    extra = safe_log_extra(
        investigationId=investigation_id,
        mode=mode,
        messageLength=message_length,
        errorCode=error_code,
    )
    logger.log(level, "investigation_event", extra=extra)
