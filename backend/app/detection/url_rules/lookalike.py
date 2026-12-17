"""Static brand lookalike and shortener lists (not threat intelligence)."""

from __future__ import annotations

# Curated educational heuristics only — not a malware/blocklist feed.
BRAND_TOKENS: dict[str, str] = {
    "microsoft": "Microsoft",
    "google": "Google",
    "gmail": "Gmail",
    "paypal": "PayPal",
    "appleid": "Apple",
    "apple": "Apple",
    "outlook": "Outlook",
    "office365": "Microsoft 365",
    "financialaid": "Financial Aid",
    "studentportal": "Student Portal",
    "blackboard": "Blackboard",
    "canvas": "Canvas LMS",
}

SHORTENER_HOSTS: frozenset[str] = frozenset(
    {
        "bit.ly",
        "bitly.com",
        "t.co",
        "tinyurl.com",
        "goo.gl",
        "ow.ly",
        "is.gd",
        "cutt.ly",
        "rebrand.ly",
        "buff.ly",
    }
)

# Small heuristic list of uncommon / frequently abused TLDs for student-scam demos.
SUSPICIOUS_TLDS: frozenset[str] = frozenset(
    {
        "zip",
        "mov",
        "country",
        "gq",
        "tk",
        "ml",
        "cf",
        "ga",
        "top",
        "xyz",
        "click",
        "loan",
        "work",
    }
)


def levenshtein(a: str, b: str) -> int:
    if a == b:
        return 0
    if not a:
        return len(b)
    if not b:
        return len(a)
    prev = list(range(len(b) + 1))
    for i, ca in enumerate(a, start=1):
        cur = [i]
        for j, cb in enumerate(b, start=1):
            ins = cur[j - 1] + 1
            delete = prev[j] + 1
            sub = prev[j - 1] + (ca != cb)
            cur.append(min(ins, delete, sub))
        prev = cur
    return prev[-1]


def skeleton(text: str) -> str:
    """Normalize for simple lookalike comparison."""
    return "".join(ch for ch in text.lower() if ch.isalnum())
