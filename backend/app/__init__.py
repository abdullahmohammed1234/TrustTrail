"""TrustTrail Flask application factory."""

from __future__ import annotations

from flask import Flask
from flask_cors import CORS

from app.api import api_bp
from app.config import Config, get_config
from app.errors import register_error_handlers


def create_app(config_object: type[Config] | None = None) -> Flask:
    app = Flask(__name__)
    cfg = config_object or get_config()
    app.config.from_object(cfg)
    cfg.validate()

    # Enforce request body size at the Flask layer.
    app.config["MAX_CONTENT_LENGTH"] = int(app.config.get("MAX_CONTENT_LENGTH", 64 * 1024))

    origins = list(app.config.get("CORS_ORIGINS") or [])
    CORS(
        app,
        resources={r"/api/*": {"origins": origins}},
        methods=["GET", "POST", "OPTIONS"],
        allow_headers=["Content-Type"],
        supports_credentials=False,
        max_age=600,
    )

    register_error_handlers(app)
    app.register_blueprint(api_bp, url_prefix="/api")
    return app
