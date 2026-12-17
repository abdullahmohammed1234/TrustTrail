"""HTTP API blueprint."""

from flask import Blueprint

api_bp = Blueprint("api", __name__)

from app.api import routes as _routes  # noqa: E402,F401
