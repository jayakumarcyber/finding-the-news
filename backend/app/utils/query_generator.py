import re
from typing import List


def generate_search_queries(claim: str, max_queries: int = 4) -> List[str]:
    """
    Deconstructs a user claim into concise, high-value search queries for verification.
    """
    clean_claim = claim.strip()
    # Remove excessive punctuation
    clean_claim_text = re.sub(r"[^\w\s]", " ", clean_claim)
    words = clean_claim_text.split()

    if not words:
        return [clean_claim]

    queries: List[str] = []

    # Query 1: Cleaned primary claim (truncated to 10 key words max)
    primary_query = " ".join(words[:10])
    queries.append(primary_query)

    # Stopwords filter for sub-queries
    stopwords = {
        "a", "an", "the", "and", "or", "but", "is", "are", "was", "were", "been", "be",
        "has", "have", "had", "do", "does", "did", "that", "this", "these", "those",
        "it", "its", "of", "in", "on", "at", "to", "for", "with", "by", "about", "against",
        "between", "into", "through", "during", "before", "after", "above", "below",
        "completely", "banned", "banning", "official", "latest", "reported"
    }

    key_words = [w for w in words if w.lower() not in stopwords]

    # Query 2: Key entities + "official announcement"
    if len(key_words) >= 2:
        entity_query = " ".join(key_words[:6]) + " official announcement"
        if entity_query not in queries:
            queries.append(entity_query)

    # Query 3: Key entities + "fact check"
    if len(key_words) >= 2:
        fact_check_query = " ".join(key_words[:6]) + " fact check"
        if fact_check_query not in queries:
            queries.append(fact_check_query)

    # Query 4: Key entities + "latest news"
    if len(key_words) >= 2:
        news_query = " ".join(key_words[:6]) + " latest news"
        if news_query not in queries:
            queries.append(news_query)

    return queries[:max_queries]
