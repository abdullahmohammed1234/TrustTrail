from app.detection.extract_urls import extract_urls, find_url_spans


def test_extract_https():
    text = "Go to https://example.com/a now"
    urls = extract_urls(text)
    assert urls == ["https://example.com/a"]


def test_extract_www():
    text = "See www.example.org/help."
    urls = extract_urls(text)
    assert urls[0].startswith("http://www.example.org/help")


def test_spans_align():
    text = "Click https://example.com/x please"
    spans = find_url_spans(text)
    assert spans
    start, end, url = spans[0]
    assert "example.com" in text[start:end]
