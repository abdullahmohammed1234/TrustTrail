"""API routes: health + investigate."""

from __future__ import annotations

import logging

from flask import current_app, jsonify, make_response, request

from app.api import api_bp
from app.detection import investigate
from app.detection.evidence import codepoint_len
from app.errors import ApiError
from app.logging_utils import log_investigation_event
from app.models.schemas import build_investigation_response, parse_investigation_request
from app.rate_limit import client_key_from_request, limiter

logger = logging.getLogger("trusttrail.api")


def _enforce_rate_limit() -> int | None:
    """Return remaining quota, or raise ApiError when exceeded."""
    if not current_app.config.get("RATE_LIMIT_ENABLED", True):
        return None

    limit = int(current_app.config.get("RATE_LIMIT_PER_MINUTE", 60))
    forwarded = None
    if current_app.config.get("TRUST_PROXY_HEADERS"):
        forwarded = request.headers.get("X-Forwarded-For")

    key = client_key_from_request(request.remote_addr, forwarded)
    allowed, remaining = limiter.check(key, limit=limit, window_seconds=60.0)
    if not allowed:
        log_investigation_event(
            logger,
            mode=None,
            message_length=None,
            error_code="RATE_LIMITED",
            level=logging.WARNING,
        )
        raise ApiError(
            "RATE_LIMITED",
            "Too many investigation requests. Please wait and try again.",
            status_code=429,
            details=[{"field": "rate", "issue": f"limit is {limit} requests per minute"}],
        )
    return remaining


@api_bp.get("/health")
def health():
    return jsonify(
        {
            "status": "ok",
            "version": current_app.config.get("SERVICE_VERSION", "0.1.0"),
            "service": current_app.config.get("SERVICE_NAME", "trusttrail-api"),
        }
    )


@api_bp.post("/investigate")
def investigate_route():
    remaining = _enforce_rate_limit()

    if not request.is_json:
        raise ApiError(
            "VALIDATION_ERROR",
            "Invalid investigation request",
            details=[{"field": "body", "issue": "Content-Type must be application/json"}],
        )

    # Use silent JSON parse; never put raw body into error messages.
    payload = request.get_json(silent=True)
    req = parse_investigation_request(payload)

    result = investigate(
        mode=req.mode,
        message=req.message,
        url=req.url,
        channel=req.channel,
    )

    message_length = codepoint_len(req.message) if req.message is not None else 0
    response_body = build_investigation_response(
        mode=req.mode,
        channel=req.channel,
        message_length=message_length,
        url_provided=bool(req.url) or (bool(req.message) and bool(result.urls)),
        result=result,
    )

    # urlProvided: true if client provided url OR message contained extracted urls
    if req.mode == "message":
        response_body["input"]["urlProvided"] = bool(req.url) or len(result.urls) > 0

    log_investigation_event(
        logger,
        investigation_id=response_body.get("investigationId"),
        mode=req.mode,
        message_length=message_length,
    )

    response = make_response(jsonify(response_body), 200)
    if remaining is not None:
        limit = int(current_app.config.get("RATE_LIMIT_PER_MINUTE", 60))
        response.headers["X-RateLimit-Limit"] = str(limit)
        response.headers["X-RateLimit-Remaining"] = str(remaining)
    return response
