import re
from typing import List, Dict, Any

NEWS_KEYWORDS = {
    "banned", "ban", "announced", "confirms", "confirmed", "launched", "launched", "government",
    "policy", "ministry", "breaking", "report", "statement", "official", "president", "minister",
    "court", "police", "investigation", "discovered", "approved", "passed", "declares", "denies"
}

NOISE_PATTERNS = [
    r"^--- Slide \d+ ---$",
    r"cookie policy|privacy policy|all rights reserved|subscribe|copyright|click here|share on twitter|share on facebook",
    r"^\d{1,2}:\d{2}\s*(am|pm)?$",
    r"page \d+ of \d+",
]


def extract_claims_from_text(text: str, max_claims: int = 5) -> List[Dict[str, Any]]:
    """
    Analyzes raw document/OCR extracted text and identifies candidate news claim statements.
    Ranks candidates based on headline indicators, sentence length, and news terminology.
    """
    if not text or not text.strip():
        return []

    lines = [line.strip() for line in text.split("\n") if line.strip()]
    candidates = []

    for line in lines:
        # Filter noise
        if any(re.search(pat, line, re.I) for pat in NOISE_PATTERNS):
            continue

        # Split line into sentences if very long
        sentences = re.split(r"(?<=[.!?])\s+", line) if len(line) > 200 else [line]

        for s in sentences:
            s_clean = s.strip()
            # Claim length check (15 to 350 chars)
            if len(s_clean) < 15 or len(s_clean) > 350:
                continue

            words = re.findall(r"\w+", s_clean.lower())
            if len(words) < 3:
                continue

            # Calculate headline / claim relevance score
            score = 0.5

            # Bonus for news keywords
            news_matches = sum(1 for w in words if w in NEWS_KEYWORDS)
            score += min(0.35, news_matches * 0.1)

            # Bonus for title case or capitalization
            if s_clean[0].isupper():
                score += 0.05
            if any(w[0].isupper() for w in s_clean.split() if w.isalpha()):
                score += 0.05

            score = round(min(1.0, score), 2)
            candidates.append({"text": s_clean, "relevance_score": score})

    # Sort descending by relevance score
    candidates.sort(key=lambda c: c["relevance_score"], reverse=True)

    # Deduplicate similar claims
    seen = set()
    unique_claims = []
    for item in candidates:
        txt = item["text"]
        if txt not in seen:
            seen.add(txt)
            unique_claims.append(item)

    # If no claims matched keywords, fallback to first non-empty readable line
    if not unique_claims and lines:
        first_valid = [l for l in lines if len(l) >= 15 and not any(re.search(p, l, re.I) for p in NOISE_PATTERNS)]
        if first_valid:
            unique_claims.append({"text": first_valid[0], "relevance_score": 0.5})

    return unique_claims[:max_claims]
