import re
from typing import List, Dict, Any


def extract_relevant_passages(
    claim: str,
    text: str,
    source_url: str,
    publisher: str | None = None,
    title: str | None = None,
    top_k: int = 4
) -> List[Dict[str, Any]]:
    """
    Splits extracted article text into logical passages/sentences and ranks them by
    relevance to the user claim.
    """
    if not text or not claim:
        return []

    # Tokenize claim into keywords
    def tokenize(s: str) -> set[str]:
        words = re.findall(r"\w+", s.lower())
        stopwords = {
            "a", "an", "the", "and", "or", "but", "is", "are", "was", "were", "been", "be",
            "has", "have", "had", "do", "does", "did", "to", "from", "in", "on", "at", "by",
            "for", "with", "about", "against", "this", "that", "it", "its"
        }
        return {w for w in words if w not in stopwords and len(w) > 2}

    claim_words = tokenize(claim)
    if not claim_words:
        return []

    # Split text into paragraphs/sentences
    raw_passages = []
    # Split by double newline or sentence boundaries
    paragraphs = [p.strip() for p in text.split("\n") if p.strip()]
    for p in paragraphs:
        if len(p) < 30:
            continue
        if len(p) > 350:
            # Sub-split long paragraphs into sentences
            sentences = re.split(r"(?<=[.!?])\s+", p)
            for s in sentences:
                if len(s.strip()) >= 30:
                    raw_passages.append(s.strip())
        else:
            raw_passages.append(p)

    scored_passages = []
    for passage in raw_passages:
        p_words = tokenize(passage)
        if not p_words:
            continue

        overlap = len(claim_words.intersection(p_words))
        if overlap > 0:
            score = round(min(1.0, (overlap / len(claim_words)) * 1.2), 2)
            scored_passages.append({
                "source_url": source_url,
                "publisher": publisher or "Publisher",
                "title": title or "",
                "passage": passage,
                "relevance_score": score,
            })

    # Sort descending by relevance score
    scored_passages.sort(key=lambda x: x["relevance_score"], reverse=True)

    # Deduplicate similar passages
    seen_texts = set()
    unique_passages = []
    for item in scored_passages:
        p_text = item["passage"]
        if p_text not in seen_texts:
            seen_texts.add(p_text)
            unique_passages.append(item)

    return unique_passages[:top_k]
