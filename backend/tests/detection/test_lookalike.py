from app.detection.url_rules.analyzer import analyze_url


def test_misleading_subdomain():
    analysis = analyze_url("http://secure-microsoft-login.tk/studentportal/login")
    rule_ids = {f.rule_id for f in analysis.findings}
    assert "url.misleading_subdomain" in rule_ids or "url.suspicious_tld" in rule_ids


def test_lookalike_brand_distance():
    # paypal vs paypa1-style / paypaI — use close misspelling
    analysis = analyze_url("https://paypa1.com/login")
    rule_ids = {f.rule_id for f in analysis.findings}
    assert "url.lookalike_brand" in rule_ids
