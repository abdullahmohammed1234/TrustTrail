"""Consistent JSON error handling. Never include submitted message bodies."""

from __future__ import annotations

from flask import Flask, jsonify
from werkzeug.exceptions import HTTPException, RequestEntityTooLarge


class ApiError(Exception):
    """Application API error with stable code and safe details."""

    def __init__(
        self,
        code: str,
        message: str,
        status_code: int = 400,
        details: list[dict] | None = None,
    ) -> None:
        super().__init__(message)
        self.code = code
        self.message = message
        self.status_code = status_code
        self.details = details or []


def error_payload(code: str, message: str, details: list[dict] | None = None) -> dict:
    return {
        "error": {
            "code": code,
            "message": message,
            "details": details or [],
        }
    }


def register_error_handlers(app: Flask) -> None:
    @app.errorhandler(ApiError)
    def handle_api_error(exc: ApiError):
        return jsonify(error_payload(exc.code, exc.message, exc.details)), exc.status_code

    @app.errorhandler(RequestEntityTooLarge)
    def handle_too_large(_exc: RequestEntityTooLarge):
        return (
            jsonify(
                error_payload(
                    "PAYLOAD_TOO_LARGE",
                    "Request body exceeds the maximum allowed size",
                )
            ),
            413,
        )

    @app.errorhandler(HTTPException)
    def handle_http_exception(exc: HTTPException):
        # Do not include request body or werkzeug description that might echo input.
        code = "VALIDATION_ERROR" if exc.code == 400 else "INTERNAL_ERROR"
        if exc.code == 404:
            message = "Not found"
            code = "VALIDATION_ERROR"
        elif exc.code == 405:
            message = "Method not allowed"
            code = "VALIDATION_ERROR"
        else:
            message = "Request could not be processed"
        status = exc.code or 500
        if status >= 500:
            code = "INTERNAL_ERROR"
            message = "An unexpected error occurred"
        return jsonify(error_payload(code, message)), status

    @app.errorhandler(Exception)
    def handle_unexpected(_exc: Exception):
        # Intentionally omit exception string — may contain user content from libraries.
        app.logger.exception("Unhandled error during request processing")
        return (
            jsonify(error_payload("INTERNAL_ERROR", "An unexpected error occurred")),
            500,
        )
