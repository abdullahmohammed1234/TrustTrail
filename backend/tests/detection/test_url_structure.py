from app.detection.url_rules.analyzer import analyze_url


def test_ip_literal_host():
    analysis = analyze_url("http://192.168.1.10/login")
    assert "ip_host" in analysis.flags
    assert any(f.rule_id == "url.ip_literal_host" for f in analysis.findings)


def test_userinfo():
    analysis = analyze_url("https://user:pass@example.com/a")
    assert "userinfo_present" in analysis.flags
    assert any(f.rule_id == "url.userinfo" for f in analysis.findings)


def test_shortener():
    analysis = analyze_url("https://bit.ly/abcd")
    assert "shortener" in analysis.flags


def test_punycode():
    analysis = analyze_url("https://xn--exmple-cua.com/")
    assert "punycode" in analysis.flags


def test_no_fetch_parse_only():
    analysis = analyze_url("https://example.com/path?x=1")
    assert analysis.parse_ok
    assert analysis.host == "example.com"
    assert "x" in analysis.query_keys
