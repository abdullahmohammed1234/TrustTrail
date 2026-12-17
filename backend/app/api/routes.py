"""API routes: health + investigate."""

from __future__ import annotations

import logging

from flask import current_app, jsonify, request

from app.api import api_bp
from app.detection import investigate
from app.detection.evidence import codepoint_len
from app.errors import ApiError
from app.logging_utils import log_investigation_event
from app.models.schemas import build_investigation_response, parse_investigation_request

logger = logging.getLogger("trusttrail.api")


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
    response = build_investigation_response(
        mode=req.mode,
        channel=req.channel,
        message_length=message_length,
        url_provided=bool(req.url) or (bool(req.message) and bool(result.urls)),
        result=result,
    )

    # urlProvided: true if client provided url OR message contained extracted urls
    if req.mode == "message":
        response["input"]["urlProvided"] = bool(req.url) or len(result.urls) > 0

    log_investigation_event(
        logger,
        investigation_id=response.get("investigationId"),
        mode=req.mode,
        message_length=message_length,
    )

    return jsonify(response)
