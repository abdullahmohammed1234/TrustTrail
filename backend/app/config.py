"""Application configuration."""

from __future__ import annotations

import os


def _split_origins(value: str) -> list[str]:
    return [part.strip() for part in value.split(",") if part.strip()]


class Config:
    SERVICE_NAME = "trusttrail-api"
    SERVICE_VERSION = "0.1.0"
    CONTRACT_VERSION = "2026-12-16.0"

    MAX_MESSAGE_CHARS = int(os.environ.get("MAX_MESSAGE_CHARS", "8000"))
    MAX_URL_CHARS = int(os.environ.get("MAX_URL_CHARS", "2048"))
    MAX_CONTENT_LENGTH = int(os.environ.get("MAX_CONTENT_LENGTH", str(64 * 1024)))

    CORS_ORIGINS = _split_origins(
        os.environ.get(
            "CORS_ORIGINS",
            "http://127.0.0.1:5173,http://localhost:5173",
        )
    )

    RATE_LIMIT_PER_MINUTE = int(os.environ.get("RATE_LIMIT_PER_MINUTE", "60"))
    DISCLAIMER = (
        "TrustTrail highlights suspicious indicators for educational purposes. "
        "Findings are not confirmation of criminal activity, and TrustTrail does not "
        "fetch or detonate submitted URLs."
    )


class TestConfig(Config):
    TESTING = True
    RATE_LIMIT_PER_MINUTE = 10_000
