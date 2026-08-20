import re
import json
from html.parser import HTMLParser
from typing import Dict, Any, Optional, List
from urllib.parse import urlparse
from app.utils.ssrf_protector import is_safe_url

NOISE_TAGS = {"script", "style", "nav", "footer", "header", "aside", "form", "noscript", "iframe", "svg"}


class ArticleHTMLParser(HTMLParser):
    """Pure Python Standard Library HTML Parser for metadata & text extraction."""

    def __init__(self):
        super().__init__()
        self.title: str = ""
        self.og_title: str = ""
        self.og_site: str = ""
        self.author: Optional[str] = None
        self.published_at: Optional[str] = None
        self.canonical_url: Optional[str] = None

        self._in_title = False
        self._tag_stack: List[str] = []
        self._current_text: List[str] = []
        self.paragraphs: List[str] = []
        self.json_ld_scripts: List[str] = []
        self._in_json_ld = False
        self._json_ld_buffer: List[str] = []

    def handle_starttag(self, tag: str, attrs: List[tuple[str, Optional[str]]]):
        tag_lower = tag.lower()
        self._tag_stack.append(tag_lower)
        attr_dict = {k.lower(): (v or "").strip() for k, v in attrs}

        if tag_lower == "title":
            self._in_title = True

        elif tag_lower == "script" and attr_dict.get("type") == "application/ld+json":
            self._in_json_ld = True
            self._json_ld_buffer = []

        elif tag_lower == "meta":
            prop = attr_dict.get("property", "") or attr_dict.get("name", "")
            content = attr_dict.get("content", "")
            if content:
                if prop in ("og:title", "twitter:title"):
                    self.og_title = content
                elif prop == "og:site_name":
                    self.og_site = content
                elif prop in ("author", "article:author"):
                    self.author = content
                elif prop in ("article:published_time", "date", "pubdate", "dc.date.issued"):
                    self.published_at = content

        elif tag_lower == "link":
            rel = attr_dict.get("rel", "")
            href = attr_dict.get("href", "")
            if rel == "canonical" and href:
                self.canonical_url = href

    def handle_endtag(self, tag: str):
        tag_lower = tag.lower()
        if self._tag_stack and self._tag_stack[-1] == tag_lower:
            self._tag_stack.pop()

        if tag_lower == "title":
            self._in_title = False

        elif tag_lower == "script" and self._in_json_ld:
            self._in_json_ld = False
            if self._json_ld_buffer:
                self.json_ld_scripts.append("".join(self._json_ld_buffer))
            self._json_ld_buffer = []

        elif tag_lower in ("p", "h1", "h2", "h3", "h4", "div", "section", "article"):
            if self._current_text:
                full_text = " ".join("".join(self._current_text).split())
                if len(full_text) > 30 and not re.search(r"cookie|privacy policy|rights reserved|subscribe|copyright", full_text, re.I):
                    self.paragraphs.append(full_text)
                self._current_text = []

    def handle_data(self, data: str):
        if not data or not data.strip():
            return

        if self._in_title:
            self.title += data
            return

        if self._in_json_ld:
            self._json_ld_buffer.append(data)
            return

        # Skip text inside noise tags
        if any(noise in self._tag_stack for noise in NOISE_TAGS):
            return

        self._current_text.append(data)


def extract_article_content(html: str, url: str) -> Dict[str, Any]:
    """
    Extracts article title, publisher, date, author, canonical URL, and clean text
    using standard library HTML parsing.
    """
    if not html:
        return {
            "title": "",
            "main_text": "",
            "author": None,
            "published_at": None,
            "publisher": None,
            "canonical_url": None,
            "content_length": 0,
        }

    parser = ArticleHTMLParser()
    try:
        parser.feed(html)
    except Exception:
        pass

    # Title selection
    title = parser.og_title.strip() if parser.og_title else parser.title.strip()

    # Publisher selection
    publisher = parser.og_site.strip() if parser.og_site else None
    if not publisher:
        netloc = urlparse(url).netloc.lower().replace("www.", "")
        publisher = netloc.split(".")[0].capitalize() if netloc else None

    # Date normalization
    published_at = normalize_iso_date(parser.published_at)

    # JSON-LD metadata parsing fallback
    author = parser.author
    for ld_raw in parser.json_ld_scripts:
        try:
            ld_data = json.loads(ld_raw)
            if isinstance(ld_data, dict):
                if not published_at and "datePublished" in ld_data:
                    published_at = normalize_iso_date(str(ld_data["datePublished"]))
                if not author and "author" in ld_data:
                    auth_val = ld_data["author"]
                    if isinstance(auth_val, dict) and "name" in auth_val:
                        author = auth_val["name"]
                    elif isinstance(auth_val, str):
                        author = auth_val
        except Exception:
            pass

    # Canonical URL SSRF validation
    canonical_url = None
    if parser.canonical_url:
        cand_canon = parser.canonical_url.strip()
        is_safe, _ = is_safe_url(cand_canon)
        if is_safe:
            canonical_url = cand_canon

    # Deduplicate paragraph texts
    unique_paragraphs = []
    seen = set()
    for p in parser.paragraphs:
        if p not in seen:
            seen.add(p)
            unique_paragraphs.append(p)

    main_text = "\n\n".join(unique_paragraphs)

    return {
        "title": title,
        "main_text": main_text,
        "author": author,
        "published_at": published_at,
        "publisher": publisher,
        "canonical_url": canonical_url,
        "content_length": len(main_text),
    }


def normalize_iso_date(date_str: Optional[str]) -> Optional[str]:
    """Normalizes a date string into YYYY-MM-DD format."""
    if not date_str:
        return None
    match = re.search(r"\d{4}-\d{2}-\d{2}", date_str)
    if match:
        return match.group(0)
    return date_str[:30]
