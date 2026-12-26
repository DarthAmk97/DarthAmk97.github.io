"""Usage: python scripts/check-publish.py FOLDER_OR_URL"""

import json
import re
import sys
from functools import cache
from html.parser import HTMLParser
from pathlib import Path
from urllib.error import HTTPError
from urllib.parse import unquote, urldefrag, urljoin, urlsplit
from urllib.request import Request, urlopen

HOME = "https://darthamk97.github.io/"
TITLE = "Reducing Qwen 3.8 27B's KV-Cache, but how?"
FIGURES = {"fig-cache", "fig-loss", "fig-tokens", "fig-cosine", "fig-letter", "fig-retrieval"}
LEGACY = {
    "about": "about.html",
    "portfolio": "work.html",
    "papers": "papers.html",
    "blogs": "writing.html",
    "resume": "cv.html",
    "contribution-snake": "about.html#links",
    "contributions": "contributions.html",
    "contributions/trace-inverter-4b-nobubble": "contribution-trace-inverter-4b-nobubble.html",
    "contributions/icml-2026-agent-repro-challenge": "contribution-icml-2026-agent-repro-challenge.html",
}
PDF = "resume/Abdullah-Khawaja-Resume.pdf"
DATA = "assets/amkwen-evidence.json"


class Page(HTMLParser):
    def __init__(self, raw):
        super().__init__()
        self.raw = raw
        self.base = ""
        self.ids, self.classes = set(), set()
        self.refs, self.text = [], []
        self.refresh = None
        self.noindex = self.script = False
        self.feed(raw)

    def handle_starttag(self, tag, attrs):
        at = dict(attrs)
        self.script |= tag == "script"
        if at.get("id"):
            self.ids.add(at["id"])
        self.classes.update((at.get("class") or "").split())
        if tag == "base":
            self.base = at.get("href") or ""
        elif tag == "meta":
            content = at.get("content") or ""
            self.noindex |= (at.get("name") or "").lower() in ("robots", "googlebot") and "noindex" in content.lower()
            if (at.get("http-equiv") or "").lower() == "refresh":
                m = re.search(r";\s*url\s*=\s*(.+)", content, re.I)
                if m:
                    self.refresh = m[1].strip("\"'")
                    self.refs.append(self.refresh)
        else:
            self.refs.extend(at[k] for k in ("href", "src", "poster") if at.get(k))

    def handle_data(self, data):
        self.text.append(data)


INTERACTIVE_ESSAYS = {"/unslopping-ai/index.html"}


def check(target):
    remote = urlsplit(target).scheme in ("http", "https")
    home = target.rstrip("/") + "/" if remote else HOME
    root = None if remote else Path(target).resolve(strict=True)
    host = urlsplit(home).netloc
    prefix = urlsplit(home).path

    @cache
    def read(url, expected=200):
        if remote:
            req = Request(url, headers={"Cache-Control": "no-cache", "User-Agent": "portfolio-publish-check/1.0"})
            try:
                response = urlopen(req, timeout=15)
            except HTTPError as exc:
                if exc.code != expected:
                    raise
                response = exc
            with response:
                assert response.status == expected, f"{url}: HTTP {response.status}, expected {expected}"
                return response.url, response.read()
        pathname = urlsplit(url).path
        file = (root / unquote(pathname.removeprefix(prefix))).resolve()
        assert file.is_relative_to(root), f"Escapes site directory: {url}"
        if file.is_dir():
            file /= "index.html"
        return urljoin(home, file.relative_to(root).as_posix()), file.read_bytes()

    @cache
    def page(url, expected=200):
        resolved, body = read(url, expected)
        parsed = Page(body.decode("utf-8-sig"))
        assert not (parsed.noindex and not parsed.refresh and expected != 404 and not resolved.endswith("/404.html")), f"Unindexable public page: {url}"
        assert not parsed.script or urlsplit(resolved).path in INTERACTIVE_ESSAYS, f"Unexpected JavaScript or SPA fallback: {url}"
        return resolved, parsed

    def local_refs(url, refs):
        for ref in refs:
            link, fragment = urldefrag(urljoin(url, ref))
            bits = urlsplit(link)
            assert urlsplit(ref).hostname not in {"localhost", "127.0.0.1", "::1"}, f"Localhost link in {url}: {ref}"
            if bits.scheme not in ("http", "https") or bits.netloc != host:
                continue
            assert bits.path.startswith(prefix), f"Leaves site root: {link}"
            if bits.path.endswith((".html", "/")):
                _, destination = page(link)
                if fragment:
                    assert unquote(fragment) in destination.ids, f"Missing anchor: {link}#{fragment} (from {url})"
            else:
                _, data = read(link)
                if bits.path.endswith(".css"):
                    local_refs(link, re.findall(r"url\(\s*['\"]?([^)'\"\s]+)", data.decode("utf-8")))

    _, index = page(home)
    assert {"editorial-index", "story-feature", "identity-rail"} <= index.classes, "Homepage isn't the approved editorial design"
    assert "https://x.com/beholdshinigami" in index.refs, "Homepage missing X profile link"

    _, models_page = page(urljoin(home, "models.html"))
    models_text = " ".join("".join(models_page.text).split())
    assert "repro-how-to-correctly-report-llm-as-a-judge-evaluations" not in models_page.raw, "Dropped LLM-as-a-judge Space still referenced"
    for item in ("AMKemma 3.2 Write", "Trace-Inverter-4B-NoBubble", "AMKwen 3.0 Write Corpus", "ICML 2026 Agent Repro Challenge"):
        assert item in models_text, f"models.html missing {item}"
    assert "metric-best" in models_page.classes, "models.html missing metric-best highlights"

    _, cv_page = page(urljoin(home, "cv.html"))
    cv_text = " ".join("".join(cv_page.text).split())
    assert "Distinction" not in cv_text, "cv.html still contains Distinction"

    article_url = urljoin(home, "amkwen.html")
    _, article = page(article_url)
    text = " ".join("".join(article.text).split())
    assert TITLE in text and FIGURES <= article.ids, "Wrong article title or missing figures"
    assert "Separate timing check: Qwen parent vs C" in text and "Why D was shipped" in text and "I did not time D" in text, "Missing C-vs-D qualification"
    assert text.index("Separate timing check: Qwen parent vs C") < text.rindex("Why D was shipped"), "C timing belongs before the D release conclusion"
    assert read(urljoin(home, PDF))[1].startswith(b"%PDF-"), "CV is not a PDF"
    assert set(json.loads(read(urljoin(home, DATA))[1])) == {"loss", "tokens", "cosine", "letter", "ruler", "cache"}, "Incomplete figure data"
    for old, dest in LEGACY.items():
        resolved, alias = page(urljoin(home, old))
        if alias.refresh:
            assert urljoin(resolved, alias.refresh) == urljoin(home, dest), f"Broken legacy route: {old}"
            local_refs(resolved, alias.refs)
        else:
            assert remote and f"{old}.html" == dest, f"Broken legacy route: {old}"
            assert alias.raw == page(urljoin(home, dest))[1].raw, f"Legacy route content mismatch: {old}"
            stub_resolved, stub = page(urljoin(home, old + "/"))
            assert stub.refresh and urljoin(stub_resolved, stub.refresh) == urljoin(home, dest), f"Broken legacy stub: {old}/"
            local_refs(stub_resolved, stub.refs)

    seeds = [home, article_url, urljoin(home, "models.html"), urljoin(home, "cv.html")] if remote else [urljoin(home, f.relative_to(root).as_posix()) for f in root.rglob("*.html")]
    for url in seeds:
        resolved, doc = page(url)
        local_refs(urljoin(resolved, doc.base), doc.refs)
    missing = "__portfolio-check-missing__/nested" if remote else "404.html"
    _, not_found = page(urljoin(home, missing), 404)
    assert "Page not found" in " ".join(not_found.text), "Custom 404 is not active"
    print(f"Portfolio publish checks passed ({len(seeds)} {'smoke' if remote else 'local'} pages, legacy routes, CV and data).")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    try:
        check(sys.argv[1])
    except (AssertionError, OSError, ValueError) as error:
        sys.exit(f"Portfolio publish check failed: {error}")
