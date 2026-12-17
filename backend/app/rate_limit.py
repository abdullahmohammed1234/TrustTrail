"""Lightweight in-memory rate limiter for /api/investigate.

Hosting limitation
------------------
This limiter is process-local. With multiple Gunicorn/uWSGI workers, each worker
keeps its own counters, so the effective limit approximates
``RATE_LIMIT_PER_MINUTE * worker_count``.

For the hackathon single-instance demo, run with one worker (or accept the
multiplied budget). A shared store (Redis, etc.) would be required for
strict multi-worker enforcement — intentionally out of scope (no paid/DB dep).
"""

from __future__ import annotations

import threading
import time
from collections import defaultdict, deque


class InMemoryRateLimiter:
    def __init__(self) -> None:
        self._lock = threading.Lock()
        self._hits: dict[str, deque[float]] = defaultdict(deque)

    def check(self, key: str, limit: int, window_seconds: float = 60.0) -> tuple[bool, int]:
        """Return (allowed, remaining). Does not record a hit when denied."""
        if limit <= 0:
            return True, 0

        now = time.monotonic()
        cutoff = now - window_seconds
        with self._lock:
            bucket = self._hits[key]
            while bucket and bucket[0] < cutoff:
                bucket.popleft()
            if len(bucket) >= limit:
                return False, 0
            bucket.append(now)
            remaining = max(0, limit - len(bucket))
            return True, remaining

    def reset(self) -> None:
        with self._lock:
            self._hits.clear()


limiter = InMemoryRateLimiter()


def client_key_from_request(remote_addr: str | None, forwarded_for: str | None) -> str:
    """Best-effort client identity. Prefer direct peer; optionally first X-Forwarded-For hop."""
    if forwarded_for:
        # Only trust X-Forwarded-For when a reverse proxy is known to set it.
        # Callers decide whether to pass the header based on TRUST_PROXY_HEADERS.
        first = forwarded_for.split(",")[0].strip()
        if first:
            return first
    return remote_addr or "unknown"
