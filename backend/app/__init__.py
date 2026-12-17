"""TrustTrail Flask application factory."""

from __future__ import annotations

from flask import Flask
from flask_cors import CORS

from app.api import api_bp
from app.config import Config
from app.errors import register_error_handlers


def create_app(config_object: type[Config] | None = None) -> Flask:
    app = Flask(__name__)
    cfg = config_object or Config
    app.config.from_object(cfg)

    origins = app.config.get("CORS_ORIGINS", ["http://127.0.0.1:5173", "http://localhost:5173"])
    CORS(
        app,
        resources={r"/api/*": {"origins": origins}},
        methods=["GET", "POST", "OPTIONS"],
        allow_headers=["Content-Type"],
    )

    register_error_handlers(app)
    app.register_blueprint(api_bp, url_prefix="/api")
    return app
