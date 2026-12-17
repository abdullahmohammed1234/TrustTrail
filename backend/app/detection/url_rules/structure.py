"""Structural URL findings (no network)."""

from __future__ import annotations

import ipaddress
import re
from urllib.parse import parse_qs, urlparse, unquote

from app.detection.types import Evidence, Finding
from app.detection.url_rules.lookalike import (
    BRAND_TOKENS,
    SHORTENER_HOSTS,
    SUSPICIOUS_TLDS,
    levenshtein,
    skeleton,
)


def _registrable_domain(host: str) -> str:
    """Best-effort eTLD+1 without PSL dependency."""
    host = host.lower().rstrip(".")
    if host.startswith("[") and host.endswith("]"):
        return host
    # Keep IP literals intact (do not treat dotted quads as domains).
    try:
        import ipaddress

        ipaddress.ip_address(host)
        return host
    except ValueError:
        pass
    parts = host.split(".")
    if len(parts) <= 2:
        return host
    # Handle simple compound TLDs used in demos.
    last_two = ".".join(parts[-2:])
    if parts[-2] in {"co", "com", "ac", "edu", "gov", "org", "net"} and len(parts) >= 3:
        if parts[-1] in {"uk", "us", "au", "nz", "za", "jp", "kr", "in"}:
            return ".".join(parts[-3:])
    return last_two


def _is_ip_host(host: str) -> bool:
    cleaned = host.strip("[]")
    try:
        ipaddress.ip_address(cleaned)
        return True
    except ValueError:
        return False


def analyze_structure(raw_url: str, url_index: int = 0) -> tuple[dict, list[Finding]]:
    findings: list[Finding] = []
    flags: list[str] = []
    parsed = urlparse(raw_url)
    scheme = (parsed.scheme or "").lower() or None
    host = parsed.hostname
    path = parsed.path or ""
    query_keys = sorted(parse_qs(parsed.query, keep_blank_values=True).keys())

    meta: dict = {
        "raw": raw_url,
        "normalized": raw_url,
        "parse_ok": bool(scheme and (host or parsed.netloc)),
        "scheme": scheme,
        "host": host,
        "registrable_domain": _registrable_domain(host) if host else None,
        "path": path or None,
        "query_keys": query_keys,
        "flags": flags,
    }

    def add_finding(
        rule_id: str,
        category: str,
        title: str,
        severity_hint: str,
        confidence: str,
        explanation: str,
        technique: str,
        weight: float,
        quote: str,
        component: str | None = "host",
        kind: str = "url_component",
        occurrence: int = 0,
    ) -> None:
        findings.append(
            Finding(
                id=f"{rule_id}#{occurrence}",
                rule_id=rule_id,
                category=category,  # type: ignore[arg-type]
                title=title,
                severity_hint=severity_hint,  # type: ignore[arg-type]
                confidence=confidence,  # type: ignore[arg-type]
                explanation=explanation,
                technique=technique,
                weight=weight,
                evidence=[
                    Evidence(
                        kind=kind,  # type: ignore[arg-type]
                        source="url",
                        quote=quote[:200],
                        url_index=url_index,
                        component=component,
                    )
                ],
            )
        )

    if scheme in {"javascript", "data"}:
        flags.append("dangerous_scheme")
        add_finding(
            "url.data_or_js_scheme",
            "suspicious_link",
            "Non-http(s) dangerous URL scheme",
            "high",
            "high",
            "javascript: or data: URLs can execute unexpected content in browsers and are treated as high-risk indicators.",
            "link_obfuscation",
            20,
            scheme or "",
            component="scheme",
        )
        meta["flags"] = flags
        return meta, findings

    if scheme == "http":
        flags.append("non_https")

    if parsed.username is not None or parsed.password is not None or "@" in (parsed.netloc or ""):
        # urlparse exposes userinfo; also flag literal @ confusion in netloc.
        if parsed.username is not None or parsed.password is not None:
            flags.append("userinfo_present")
            add_finding(
                "url.userinfo",
                "suspicious_link",
                "URL includes userinfo (user:pass@host)",
                "medium",
                "high",
                "Embedded credentials in URLs are unusual for legitimate campus links and can obscure the real host.",
                "link_obfuscation",
                14,
                parsed.netloc or raw_url,
                component="netloc",
            )
        elif "@" in raw_url:
            flags.append("at_symbol_confusion")
            add_finding(
                "url.at_symbol_confusion",
                "suspicious_link",
                "URL contains '@' confusion pattern",
                "medium",
                "medium",
                "The '@' character can trick readers about which host a link actually targets.",
                "link_obfuscation",
                12,
                raw_url,
                component="raw",
                kind="pattern",
            )

    if host and _is_ip_host(host):
        flags.append("ip_host")
        add_finding(
            "url.ip_literal_host",
            "suspicious_link",
            "Host is a raw IP address",
            "medium",
            "high",
            "Legitimate institutional services typically use domain names, not bare IP hosts.",
            "link_obfuscation",
            14,
            host,
        )

    if host and "xn--" in host.lower():
        flags.append("punycode")
        add_finding(
            "url.punycode_host",
            "suspicious_link",
            "Internationalized (punycode) host label",
            "low",
            "medium",
            "Punycode hosts can be legitimate, but they are also used in lookalike domains. Verify carefully.",
            "brand_impersonation",
            8,
            host,
        )

    if host:
        reg = meta["registrable_domain"] or host
        tld = reg.rsplit(".", 1)[-1].lower() if "." in reg else ""
        if tld in SUSPICIOUS_TLDS:
            flags.append("suspicious_tld")
            add_finding(
                "url.suspicious_tld",
                "suspicious_link",
                "Uncommon or frequently abused TLD (heuristic)",
                "low",
                "low",
                "The domain uses a TLD that appears often in abuse reports. This is a heuristic signal only, not confirmation of malice.",
                "link_obfuscation",
                6,
                reg,
            )

        labels = host.lower().split(".")
        if len(labels) >= 5:
            flags.append("excess_subdomains")
            add_finding(
                "url.excess_subdomains",
                "suspicious_link",
                "Unusually deep subdomain chain",
                "low",
                "low",
                "Very deep subdomain chains are sometimes used to make a link look more official than it is.",
                "link_obfuscation",
                6,
                host,
            )

        host_skel = skeleton(host)
        reg_skel = skeleton(reg)
        reg_label = reg.split(".")[0] if reg else ""
        reg_label_skel = skeleton(reg_label)
        for token, brand_name in BRAND_TOKENS.items():
            tok_skel = skeleton(token)
            brand_in_subdomain = token in ".".join(labels[:-2]) or any(
                token in label for label in labels[:-2]
            )
            # e.g. secure-microsoft-login.tk — brand embedded in registrable label with filler.
            brand_embedded_in_label = (
                len(tok_skel) >= 5
                and tok_skel in reg_label_skel
                and reg_label_skel != tok_skel
            )
            if brand_in_subdomain or brand_embedded_in_label:
                flags.append("misleading_subdomain")
                add_finding(
                    "url.misleading_subdomain",
                    "impersonation",
                    f"Brand token used in host while domain is not official ({brand_name})",
                    "high",
                    "medium",
                    f"The host contains a '{brand_name}'-like label, but the registrable domain is not an official "
                    f"{brand_name} property. This pattern is consistent with brand impersonation and is not confirmation by itself.",
                    "brand_impersonation",
                    18,
                    host,
                    occurrence=len([f for f in findings if f.rule_id == "url.misleading_subdomain"]),
                )
                break

            # Lookalike on registrable domain label (close misspelling).
            dist = levenshtein(reg_label_skel, tok_skel)
            if 0 < dist <= 2 and len(tok_skel) >= 5:
                flags.append("lookalike_brand")
                add_finding(
                    "url.lookalike_brand",
                    "impersonation",
                    f"Possible lookalike of {brand_name}",
                    "high",
                    "medium",
                    f"The domain is structurally similar to '{brand_name}' but does not exactly match known official naming. "
                    "Treat as a possible impersonation indicator and navigate only via official bookmarks.",
                    "brand_impersonation",
                    18,
                    reg,
                    occurrence=len([f for f in findings if f.rule_id == "url.lookalike_brand"]),
                )
                break

        if host.lower() in SHORTENER_HOSTS or any(
            host.lower().endswith("." + h) for h in SHORTENER_HOSTS
        ):
            flags.append("shortener")
            add_finding(
                "url.shortener",
                "suspicious_link",
                "Known URL shortener host",
                "low",
                "high",
                "Shortener hosts hide the final destination. Combine with other indicators before trusting the link.",
                "link_obfuscation",
                8,
                host,
            )

    # Heavy percent-encoding in host/path
    encoded_hits = len(re.findall(r"%[0-9A-Fa-f]{2}", raw_url))
    if encoded_hits >= 3 and ("%2f" in raw_url.lower() or "%2e" in raw_url.lower() or host and "%" in host):
        flags.append("heavy_encoding")
        add_finding(
            "url.hex_or_encoded_host",
            "obfuscation",
            "Heavy percent-encoding in URL",
            "low",
            "medium",
            "Unusual encoding can obscure the true path or host. This is a structural suspicion signal.",
            "link_obfuscation",
            8,
            unquote(raw_url)[:120],
            component="path",
            kind="pattern",
        )

    meta["flags"] = flags
    return meta, findings
