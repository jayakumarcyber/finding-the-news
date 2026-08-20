from urllib.parse import urlparse, parse_qs, urlencode, urlunparse
from typing import List, Dict, Any

TRACKING_PARAMS = {
    "utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content",
    "fbclid", "gclid", "mc_cid", "mc_eid", "_ga", "_hsenc", "_hsmi"
}


def normalize_url(url: str) -> str | None:
    """
    Normalizes a URL by converting host to lowercase, stripping tracking query parameters,
    and removing trailing slashes. Returns None if the URL is invalid or not HTTP/HTTPS.
    """
    if not url or not isinstance(url, str):
        return None

    url = url.strip()
    if not (url.startswith("http://") or url.startswith("https://")):
        return None

    try:
        parsed = urlparse(url)

        # Validate scheme
        if parsed.scheme.lower() not in ("http", "https"):
            return None

        # Validate hostname
        netloc = parsed.netloc.lower()
        if netloc.startswith("www."):
            netloc = netloc[4:]
        if not netloc:
            return None

        # Remove tracking query parameters
        query_params = parse_qs(parsed.query, keep_blank_values=True)
        filtered_params = {
            k: v for k, v in query_params.items() if k.lower() not in TRACKING_PARAMS
        }
        new_query = urlencode(filtered_params, doseq=True)

        # Normalize path
        path = parsed.path
        if path.endswith("/") and len(path) > 1:
            path = path[:-1]

        normalized = urlunparse((
            parsed.scheme.lower(),
            netloc,
            path,
            parsed.params,
            new_query,
            parsed.fragment
        ))
        return normalized

    except Exception:
        return None


def deduplicate_sources(sources: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    """
    Removes duplicate search sources based on normalized URLs.
    Preserves the first occurrence.
    """
    seen_urls = set()
    unique_sources = []

    for source in sources:
        raw_url = source.get("url")
        norm_url = normalize_url(raw_url)

        if not norm_url:
            continue

        if norm_url not in seen_urls:
            seen_urls.add(norm_url)
            # Update source with clean normalized URL
            source["url"] = norm_url
            unique_sources.append(source)

    return unique_sources
