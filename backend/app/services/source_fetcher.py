import httpx
import logging
from typing import Tuple, Optional
from app.core.config import settings
from app.utils.ssrf_protector import is_safe_url

logger = logging.getLogger("finding_the_news.source_fetcher")

MAX_RESPONSE_BYTES = 2 * 1024 * 1024  # 2MB Limit
ALLOWED_CONTENT_TYPES = ("text/html", "application/xhtml+xml", "text/plain")
DEFAULT_USER_AGENT = "FindingTheNews/1.0 (+https://findingthenews.local)"
MAX_REDIRECTS = 3


class SourceFetcher:
    """SSRF-validated asynchronous HTTP webpage content fetcher."""

    @staticmethod
    async def fetch_source_html(url: str) -> Tuple[str, Optional[str], str]:
        """
        Fetches webpage HTML for a given URL safely.
        Returns Tuple of (retrieval_status, html_content_or_none, final_url).
        Statuses: FETCHED, BLOCKED, TIMEOUT, NOT_FOUND, UNSUPPORTED_CONTENT, TOO_LARGE, ERROR
        """
        # 1. SSRF Check on initial URL
        is_safe, reason = is_safe_url(url)
        if not is_safe:
            logger.warning(f"SSRF Check rejected URL '{url}': {reason}")
            return "BLOCKED", None, url

        current_url = url
        redirect_count = 0

        timeout_config = httpx.Timeout(
            timeout=float(settings.SEARCH_TIMEOUT_SECONDS),
            connect=3.0,
            read=5.0,
        )

        headers = {
            "User-Agent": DEFAULT_USER_AGENT,
            "Accept": "text/html,application/xhtml+xml,text/plain;q=0.9,*/*;q=0.8",
            "Accept-Language": "en-US,en;q=0.9",
        }

        try:
            async with httpx.AsyncClient(timeout=timeout_config, follow_redirects=False) as client:
                while redirect_count <= MAX_REDIRECTS:
                    # Stream response to protect server memory
                    async with client.stream("GET", current_url, headers=headers) as response:
                        # Handle Redirects manually to enforce SSRF check on location URL
                        if response.status_code in (301, 302, 303, 307, 308):
                            location = response.headers.get("location")
                            if not location:
                                return "ERROR", None, current_url

                            # Resolve relative redirect URL
                            from urllib.parse import urljoin
                            next_url = urljoin(current_url, location)

                            # SSRF Check on redirect URL
                            is_safe_redirect, redirect_reason = is_safe_url(next_url)
                            if not is_safe_redirect:
                                logger.warning(f"SSRF Check rejected redirect URL '{next_url}': {redirect_reason}")
                                return "BLOCKED", None, current_url

                            current_url = next_url
                            redirect_count += 1
                            continue

                        # Check HTTP Status Codes
                        if response.status_code == 404:
                            return "NOT_FOUND", None, current_url
                        elif response.status_code in (401, 403, 429):
                            return "BLOCKED", None, current_url
                        elif response.status_code != 200:
                            return "ERROR", None, current_url

                        # Validate Content-Type
                        content_type = response.headers.get("content-type", "").lower()
                        if content_type and not any(allowed in content_type for allowed in ALLOWED_CONTENT_TYPES):
                            logger.info(f"Unsupported Content-Type '{content_type}' for URL: {current_url}")
                            return "UNSUPPORTED_CONTENT", None, current_url

                        # Stream content up to MAX_RESPONSE_BYTES limit
                        chunks = []
                        downloaded_bytes = 0
                        async for chunk in response.aiter_bytes():
                            downloaded_bytes += len(chunk)
                            if downloaded_bytes > MAX_RESPONSE_BYTES:
                                logger.warning(f"Page size exceeded {MAX_RESPONSE_BYTES} bytes limit for URL: {current_url}")
                                return "TOO_LARGE", None, current_url
                            chunks.append(chunk)

                        # Decode HTML string
                        html_bytes = b"".join(chunks)
                        # Detect encoding from headers or fallback utf-8
                        encoding = response.encoding or "utf-8"
                        try:
                            html_text = html_bytes.decode(encoding, errors="replace")
                        except Exception:
                            html_text = html_bytes.decode("utf-8", errors="replace")

                        return "FETCHED", html_text, current_url

                return "ERROR", None, current_url

        except httpx.TimeoutException:
            logger.warning(f"HTTP Timeout fetching URL: {url}")
            return "TIMEOUT", None, current_url
        except Exception as err:
            logger.warning(f"HTTP Error fetching URL '{url}': {str(err)}")
            return "ERROR", None, current_url
