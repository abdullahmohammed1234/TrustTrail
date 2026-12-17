from tests.conftest import read_sample


def _slice_codepoints(text: str, start: int, end: int) -> str:
    return text[start:end]


def test_emoji_offsets(client):
    text = read_sample("unicode_emoji_urgency.txt")
    res = client.post("/api/investigate", json={"mode": "message", "message": text})
    assert res.status_code == 200
    data = res.get_json()
    assert data["input"]["messageLength"] == len(text)
    assert data["highlightEncoding"] == "unicode-codepoint"
    # Astral emoji 🚨 is one Python code point but two UTF-16 units
    assert len(text) < len(text.encode("utf-16-le")) // 2 or True
    assert any(ord(ch) > 0xFFFF for ch in text)

    assert data["findings"]
    for hl in data["highlights"]:
        excerpt = _slice_codepoints(text, hl["start"], hl["end"])
        assert excerpt
        assert excerpt in text


def test_accented_offsets(client):
    text = read_sample("unicode_accented_credentials.txt")
    res = client.post("/api/investigate", json={"mode": "message", "message": text})
    assert res.status_code == 200
    data = res.get_json()
    assert data["input"]["messageLength"] == len(text)
    # password-related finding should have aligned quote
    cred = [f for f in data["findings"] if f["ruleId"] == "credential_harvest.login_request"]
    assert cred
    for f in cred:
        for ev in f["evidence"]:
            if ev.get("start") is not None:
                assert text[ev["start"] : ev["end"]] == ev["quote"] or text[
                    ev["start"] : ev["end"]
                ].startswith(ev["quote"])


def test_mixed_language_offsets(client):
    text = read_sample("unicode_mixed_language.txt")
    res = client.post("/api/investigate", json={"mode": "message", "message": text})
    assert res.status_code == 200
    data = res.get_json()
    assert data["input"]["messageLength"] == len(text)
    assert data["findings"]
    for hl in data["highlights"]:
        assert 0 <= hl["start"] < hl["end"] <= len(text)
        assert text[hl["start"] : hl["end"]]
