"""Educational technique catalog."""

from __future__ import annotations

from app.detection.types import Finding, TechniqueInfo

CATALOG: dict[str, TechniqueInfo] = {
    "urgency_bait": TechniqueInfo(
        key="urgency_bait",
        title="Urgency bait",
        summary=(
            "Attackers invent deadlines or account threats so you act before thinking. "
            "Slow down and verify through official channels."
        ),
    ),
    "credential_harvesting": TechniqueInfo(
        key="credential_harvesting",
        title="Credential harvesting",
        summary=(
            "Attackers impersonate trusted offices and ask you to 'verify' an account so they can "
            "steal passwords or session codes."
        ),
    ),
    "payment_redirect": TechniqueInfo(
        key="payment_redirect",
        title="Payment redirection",
        summary=(
            "Scammers push unusual payment methods (gift cards, crypto, wires) or fake tuition "
            "deadlines to collect money that cannot be recovered."
        ),
    ),
    "brand_impersonation": TechniqueInfo(
        key="brand_impersonation",
        title="Brand or office impersonation",
        summary=(
            "Messages and domains are crafted to look like a school office or familiar brand. "
            "Check the real registrable domain and use published contacts."
        ),
    ),
    "link_obfuscation": TechniqueInfo(
        key="link_obfuscation",
        title="Link obfuscation",
        summary=(
            "Shorteners, encoding tricks, and lookalike hosts hide where a link really goes. "
            "Prefer typing known URLs yourself."
        ),
    ),
    "too_good_to_be_true": TechniqueInfo(
        key="too_good_to_be_true",
        title="Too good to be true",
        summary=(
            "Unsolicited prizes, guaranteed scholarships, or surprise refunds are used as bait "
            "for credential theft or payment fraud."
        ),
    ),
}


def techniques_for_findings(findings: list[Finding]) -> list[TechniqueInfo]:
    keys: list[str] = []
    for finding in findings:
        if finding.technique in CATALOG and finding.technique not in keys:
            keys.append(finding.technique)
    return [CATALOG[k] for k in keys]
