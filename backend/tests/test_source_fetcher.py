import pytest
from app.services.content_extractor import extract_article_content
from app.services.evidence_retriever import extract_relevant_passages


def test_article_content_extractor():
    sample_html = """
    <!DOCTYPE html>
    <html>
    <head>
        <title>NASA Announces New Lunar Mission Launch</title>
        <meta property="og:site_name" content="NASA Official" />
        <meta property="article:published_time" content="2026-08-20T10:00:00Z" />
        <meta name="author" content="Jane Doe" />
        <link rel="canonical" href="https://nasa.gov/lunar-mission" />
    </head>
    <body>
        <nav><a href="/">Home</a></nav>
        <article>
            <h1>NASA Announces New Lunar Mission Launch</h1>
            <p>NASA officials today confirmed the successful launch of the new lunar satellite mission from Cape Canaveral.</p>
            <p>The mission aims to survey lunar ice deposits over the next three years using advanced sensors.</p>
        </article>
        <footer>Copyright 2026 NASA</footer>
    </body>
    </html>
    """
    extracted = extract_article_content(sample_html, "https://nasa.gov/lunar-mission")
    assert extracted["title"] == "NASA Announces New Lunar Mission Launch"
    assert extracted["publisher"] == "NASA Official"
    assert extracted["author"] == "Jane Doe"
    assert extracted["published_at"] == "2026-08-20"
    assert extracted["canonical_url"] == "https://nasa.gov/lunar-mission"
    assert "successful launch of the new lunar satellite mission" in extracted["main_text"]


def test_passage_relevance_ranking():
    claim = "NASA launches new lunar satellite mission"
    text = (
        "The weather in Florida was sunny yesterday morning.\n\n"
        "NASA officials today confirmed the successful launch of the new lunar satellite mission from Cape Canaveral.\n\n"
        "Local restaurants reported increased tourism over the weekend."
    )
    passages = extract_relevant_passages(
        claim=claim,
        text=text,
        source_url="https://nasa.gov/lunar-mission",
        publisher="NASA",
        title="Lunar Satellite",
        top_k=2
    )

    assert len(passages) >= 1
    top_p = passages[0]
    assert "NASA officials today confirmed the successful launch" in top_p["passage"]
    assert top_p["relevance_score"] > 0.5
    assert top_p["source_url"] == "https://nasa.gov/lunar-mission"
