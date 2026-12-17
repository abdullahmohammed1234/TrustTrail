from __future__ import annotations

from pathlib import Path

import pytest

from app import create_app
from app.config import TestConfig
from app.rate_limit import limiter

SAMPLES = Path(__file__).resolve().parents[2] / "samples"


@pytest.fixture()
def app():
    limiter.reset()
    application = create_app(TestConfig)
    application.config["MAX_CONTENT_LENGTH"] = 64 * 1024
    return application


@pytest.fixture()
def client(app):
    return app.test_client()


@pytest.fixture()
def samples_dir() -> Path:
    return SAMPLES


def read_sample(name: str) -> str:
    return (SAMPLES / name).read_text(encoding="utf-8").strip()
