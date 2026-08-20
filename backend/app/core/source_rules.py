from urllib.parse import urlparse
from typing import Set

# Category Domain Rules
OFFICIAL_TLDS: Set[str] = {".gov", ".gov.in", ".gov.uk", ".gov.au", ".edu", ".edu.in", ".mil", ".gov.ca"}

OFFICIAL_DOMAINS: Set[str] = {
    "who.int",
    "un.org",
    "cdc.gov",
    "pib.gov.in",
    "nasa.gov",
    "ec.europa.eu",
    "whitehouse.gov",
    "fda.gov",
    "isro.gov.in",
    "reservebank.in",
    "rbi.org.in",
}

FACT_CHECK_DOMAINS: Set[str] = {
    "factcheck.org",
    "snopes.com",
    "politifact.com",
    "altnews.in",
    "boomlive.in",
    "checkyourfact.com",
    "fullfact.org",
    "factly.in",
    "vishvasnews.com",
    "apnews.com/hub/ap-fact-check",
    "reuters.com/fact-check",
}

MAJOR_NEWS_DOMAINS: Set[str] = {
    "reuters.com",
    "apnews.com",
    "bbc.com",
    "bbc.co.uk",
    "thehindu.com",
    "indianexpress.com",
    "nytimes.com",
    "washingtonpost.com",
    "bloomberg.com",
    "aljazeera.com",
    "ndtv.com",
    "hindustantimes.com",
    "theguardian.com",
    "cnn.com",
    "cnbc.com",
    "timesofindia.indiatimes.com",
    "wsj.com",
    "economist.com",
    "ft.com",
}

SPECIALIZED_DOMAINS: Set[str] = {
    "nature.com",
    "sciencedirect.com",
    "thelancet.com",
    "arxiv.org",
    "techcrunch.com",
    "wired.com",
    "theverge.com",
    "arstechnica.com",
}


def classify_source_domain(url: str, publisher: str | None = None) -> str:
    """
    Classify source into categories: OFFICIAL, MAJOR_NEWS, FACT_CHECK, SPECIALIZED, SECONDARY, UNKNOWN.
    Source type indicates source characteristics, not absolute truth.
    """
    if not url:
        return "UNKNOWN"

    try:
        parsed = urlparse(url)
        netloc = parsed.netloc.lower()
        if netloc.startswith("www."):
            netloc = netloc[4:]

        path = parsed.path.lower()
        full_domain_path = f"{netloc}{path}"

        # 1. Check Official TLDs & Specific Official Domains
        if any(netloc.endswith(tld) for tld in OFFICIAL_TLDS) or netloc in OFFICIAL_DOMAINS:
            return "OFFICIAL"

        # 2. Check Fact-Check Domains
        if netloc in FACT_CHECK_DOMAINS or any(fc in full_domain_path for fc in FACT_CHECK_DOMAINS):
            return "FACT_CHECK"

        # Check publisher name if available
        if publisher and "fact check" in publisher.lower():
            return "FACT_CHECK"

        # 3. Check Major News Domains
        if netloc in MAJOR_NEWS_DOMAINS or any(netloc.endswith("." + d) for d in MAJOR_NEWS_DOMAINS):
            return "MAJOR_NEWS"

        # 4. Check Specialized Domains
        if netloc in SPECIALIZED_DOMAINS or any(netloc.endswith("." + d) for d in SPECIALIZED_DOMAINS):
            return "SPECIALIZED"

        # 5. Default fallback to SECONDARY for general web domains
        if netloc:
            return "SECONDARY"

        return "UNKNOWN"

    except Exception:
        return "UNKNOWN"
