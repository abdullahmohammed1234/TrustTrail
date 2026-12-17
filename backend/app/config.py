"""Application configuration with development / production separation."""

from __future__ import annotations

import os


def _split_origins(value: str) -> list[str]:
    return [part.strip() for part in value.split(",") if part.strip()]


def _env_bool(name: str, default: bool) -> bool:
    raw = os.environ.get(name)
    if raw is None:
        return default
    return raw.strip().lower() in {"1", "true", "yes", "on"}


class Config:
    SERVICE_NAME = "trusttrail-api"
    SERVICE_VERSION = "0.1.0"
    CONTRACT_VERSION = "2026-12-16.0"
    ENV = "base"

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
    RATE_LIMIT_ENABLED = _env_bool("RATE_LIMIT_ENABLED", True)
    # When True, use first X-Forwarded-For hop for rate-limit keys (only behind a trusted proxy).
    TRUST_PROXY_HEADERS = _env_bool("TRUST_PROXY_HEADERS", False)

    DISCLAIMER = (
        "TrustTrail highlights suspicious indicators for educational purposes. "
        "Findings are not confirmation of criminal activity, and TrustTrail does not "
        "fetch or detonate submitted URLs."
    )

    @classmethod
    def validate(cls) -> None:
        origins = list(cls.CORS_ORIGINS)
        if not origins:
            raise RuntimeError("CORS_ORIGINS must include at least one allowed origin")
        if any(origin == "*" for origin in origins):
            raise RuntimeError("CORS_ORIGINS must not use wildcard '*' (overly permissive)")


class DevelopmentConfig(Config):
    ENV = "development"
    DEBUG = True
    RATE_LIMIT_PER_MINUTE = int(os.environ.get("RATE_LIMIT_PER_MINUTE", "120"))


class ProductionConfig(Config):
    ENV = "production"
    DEBUG = False
    # Must be set explicitly in production (no localhost defaults).
    CORS_ORIGINS = _split_origins(os.environ.get("CORS_ORIGINS", ""))

    @classmethod
    def validate(cls) -> None:
        if not cls.CORS_ORIGINS:
            raise RuntimeError(
                "Production requires CORS_ORIGINS to be set to the frontend origin(s)"
            )
        super().validate()


class TestConfig(Config):
    ENV = "test"
    TESTING = True
    DEBUG = False
    RATE_LIMIT_PER_MINUTE = 10_000
    RATE_LIMIT_ENABLED = True
    TRUST_PROXY_HEADERS = False
    CORS_ORIGINS = ["http://127.0.0.1:5173", "http://localhost:5173"]


def get_config() -> type[Config]:
    name = os.environ.get("TRUSTTRAIL_ENV", os.environ.get("FLASK_ENV", "development")).lower()
    if name in {"prod", "production"}:
        return ProductionConfig
    if name == "test":
        return TestConfig
    return DevelopmentConfig
