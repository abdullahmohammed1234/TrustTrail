import pytest

from app import create_app
from app.config import DevelopmentConfig, ProductionConfig, TestConfig


def test_development_config_rejects_wildcard(monkeypatch):
    class Wild(DevelopmentConfig):
        CORS_ORIGINS = ["*"]

    with pytest.raises(RuntimeError, match="wildcard"):
        create_app(Wild)


def test_production_requires_cors_origins(monkeypatch):
    class EmptyProd(ProductionConfig):
        CORS_ORIGINS = []

    with pytest.raises(RuntimeError, match="CORS_ORIGINS"):
        create_app(EmptyProd)


def test_production_accepts_explicit_origin(monkeypatch):
    class OkProd(ProductionConfig):
        CORS_ORIGINS = ["https://trusttrail.pages.dev"]

    app = create_app(OkProd)
    assert app.config["ENV"] == "production"
    assert "https://trusttrail.pages.dev" in app.config["CORS_ORIGINS"]


def test_max_content_length_applied():
    app = create_app(TestConfig)
    assert app.config["MAX_CONTENT_LENGTH"] == TestConfig.MAX_CONTENT_LENGTH
