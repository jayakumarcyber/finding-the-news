from abc import ABC, abstractmethod
from typing import List, Dict, Any
import httpx
import re
from urllib.parse import unquote, urlparse
from app.core.config import settings


class SearchProvider(ABC):
    """Abstract search provider interface."""

    @abstractmethod
    async def search(self, query: str, max_results: int = 8) -> List[Dict[str, Any]]:
        """Executes search query and returns list of raw dicts."""
        pass


class DuckDuckGoProvider(SearchProvider):
    """Real-time free web search using DuckDuckGo HTML parsing."""

    async def search(self, query: str, max_results: int = 8) -> List[Dict[str, Any]]:
        results = []
        url = "https://html.duckduckgo.com/html/"
        headers = {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
            "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        }
        data = {"q": query}

        try:
            async with httpx.AsyncClient(timeout=settings.SEARCH_TIMEOUT_SECONDS, follow_redirects=True) as client:
                response = await client.post(url, data=data, headers=headers)
                if response.status_code != 200:
                    return []

                html = response.text
                # Parse HTML snippets
                blocks = re.findall(r'<div class="result__body">(.*?)</div>\s*</div>', html, re.DOTALL)
                
                for block in blocks[:max_results]:
                    # Extract link
                    link_match = re.search(r'href="([^"]+)"', block)
                    title_match = re.search(r'<a class="result__a"[^>]*>(.*?)</a>', block, re.DOTALL)
                    snippet_match = re.search(r'<a class="result__snippet"[^>]*>(.*?)</a>', block, re.DOTALL)

                    if link_match and title_match:
                        raw_url = link_match.group(1)
                        # DDG redirect clean up
                        if "//duckduckgo.com/l/?" in raw_url or "/l/?" in raw_url:
                            url_param = re.search(r'uddg=([^&]+)', raw_url)
                            if url_param:
                                raw_url = unquote(url_param.group(1))

                        clean_title = re.sub(r'<[^>]+>', '', title_match.group(1)).strip()
                        clean_snippet = re.sub(r'<[^>]+>', '', snippet_match.group(1)).strip() if snippet_match else ""
                        
                        netloc = urlparse(raw_url).netloc.lower().replace("www.", "")
                        publisher_name = netloc.split(".")[0].capitalize() if netloc else "Unknown Publisher"

                        if raw_url.startswith("http"):
                            results.append({
                                "title": clean_title,
                                "url": raw_url,
                                "publisher": publisher_name,
                                "snippet": clean_snippet,
                                "published_at": None,
                            })

        except Exception:
            pass

        return results


class TavilySearchProvider(SearchProvider):
    """Tavily search API integration."""

    async def search(self, query: str, max_results: int = 8) -> List[Dict[str, Any]]:
        if not settings.SEARCH_API_KEY:
            return []
        
        url = settings.SEARCH_API_URL or "https://api.tavily.com/search"
        payload = {
            "api_key": settings.SEARCH_API_KEY,
            "query": query,
            "max_results": max_results,
            "include_raw_content": False,
        }
        results = []
        try:
            async with httpx.AsyncClient(timeout=settings.SEARCH_TIMEOUT_SECONDS) as client:
                res = await client.post(url, json=payload)
                if res.status_code == 200:
                    data = res.json()
                    for item in data.get("results", []):
                        raw_url = item.get("url")
                        netloc = urlparse(raw_url).netloc.lower().replace("www.", "")
                        publisher = item.get("source") or (netloc.split(".")[0].capitalize() if netloc else "Publisher")
                        results.append({
                            "title": item.get("title", ""),
                            "url": raw_url,
                            "publisher": publisher,
                            "snippet": item.get("content", ""),
                            "published_at": item.get("published_date"),
                        })
        except Exception:
            pass

        return results


class SerperSearchProvider(SearchProvider):
    """Serper Google search API integration."""

    async def search(self, query: str, max_results: int = 8) -> List[Dict[str, Any]]:
        if not settings.SEARCH_API_KEY:
            return []

        url = settings.SEARCH_API_URL or "https://google.serper.dev/search"
        headers = {"X-API-KEY": settings.SEARCH_API_KEY, "Content-Type": "application/json"}
        payload = {"q": query, "num": max_results}
        results = []

        try:
            async with httpx.AsyncClient(timeout=settings.SEARCH_TIMEOUT_SECONDS) as client:
                res = await client.post(url, json=payload, headers=headers)
                if res.status_code == 200:
                    data = res.json()
                    for item in data.get("organic", []):
                        raw_url = item.get("link")
                        netloc = urlparse(raw_url).netloc.lower().replace("www.", "")
                        publisher = netloc.split(".")[0].capitalize() if netloc else "Publisher"
                        results.append({
                            "title": item.get("title", ""),
                            "url": raw_url,
                            "publisher": publisher,
                            "snippet": item.get("snippet", ""),
                            "published_at": item.get("date"),
                        })
        except Exception:
            pass

        return results


class MockSearchProvider(SearchProvider):
    """Mock search provider for isolated testing."""

    async def search(self, query: str, max_results: int = 8) -> List[Dict[str, Any]]:
        return [
            {
                "title": f"Official Statement Regarding {query[:20]}",
                "url": "https://pib.gov.in/PressReleasePage.aspx?PRID=1980001",
                "publisher": "Press Information Bureau",
                "snippet": f"Official announcement and clarification concerning recent reports on {query}.",
                "published_at": "2026-08-15",
            },
            {
                "title": f"Fact Check: Clarification on {query[:25]}",
                "url": "https://altnews.in/fact-check-verification-report",
                "publisher": "Alt News",
                "snippet": f"Independent examination and source evaluation of claims stating {query}.",
                "published_at": "2026-08-16",
            },
            {
                "title": f"Breaking News Coverage: {query[:30]}",
                "url": "https://reuters.com/world/news-coverage-report",
                "publisher": "Reuters",
                "snippet": f"Global news reporting and statement verification regarding {query}.",
                "published_at": "2026-08-17",
            },
        ][:max_results]


def get_search_provider() -> SearchProvider:
    """Factory returning configured search provider."""
    prov = settings.SEARCH_PROVIDER.lower()
    if prov == "tavily" and settings.SEARCH_API_KEY:
        return TavilySearchProvider()
    elif prov == "serper" and settings.SEARCH_API_KEY:
        return SerperSearchProvider()
    elif prov == "mock":
        return MockSearchProvider()
    else:
        return DuckDuckGoProvider()
