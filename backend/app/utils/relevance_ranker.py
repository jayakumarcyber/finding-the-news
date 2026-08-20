import re


def calculate_relevance_score(claim: str, title: str, snippet: str) -> float:
    """
    Calculates a deterministic relevance score between 0.0 and 1.0 based on keyword
    and n-gram overlap between the user claim and the candidate title + snippet.
    """
    if not claim or not title:
        return 0.0

    # Tokenize and clean text
    def tokenize(text: str) -> set[str]:
        words = re.findall(r"\w+", text.lower())
        stopwords = {
            "a", "an", "the", "and", "or", "but", "is", "are", "was", "were", "been", "be",
            "has", "have", "had", "do", "does", "did", "to", "from", "in", "on", "at", "by",
            "for", "with", "about", "against", "this", "that", "it", "its"
        }
        return {w for w in words if w not in stopwords and len(w) > 2}

    claim_words = tokenize(claim)
    if not claim_words:
        return 0.5

    title_words = tokenize(title)
    snippet_words = tokenize(snippet or "")

    # Calculate title match (weighted higher)
    title_overlap = len(claim_words.intersection(title_words)) / len(claim_words)

    # Calculate snippet match
    snippet_overlap = len(claim_words.intersection(snippet_words)) / len(claim_words) if snippet_words else 0.0

    # Combined score with title receiving 60% weight and snippet receiving 40% weight
    raw_score = (title_overlap * 0.60) + (snippet_overlap * 0.40)

    # Add minor boost if major title words align
    final_score = min(1.0, max(0.1, round(raw_score, 2)))
    return final_score
