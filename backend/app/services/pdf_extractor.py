import io
import re
import logging
from typing import Tuple
from app.core.config import settings

logger = logging.getLogger("finding_the_news.pdf_extractor")


def extract_pdf_text(file_bytes: bytes) -> Tuple[str, int, bool]:
    """
    Extracts text from PDF documents.
    Attempts direct text stream extraction first up to MAX_PDF_PAGES.
    Returns (extracted_text, page_count, ocr_used).
    """
    page_count = 0
    extracted_paragraphs = []
    ocr_used = False

    # Try pypdf or PyPDF2 if available
    try:
        import pypdf
        reader = pypdf.PdfReader(io.BytesIO(file_bytes))
        page_count = len(reader.pages)
        max_pages = min(page_count, settings.MAX_PDF_PAGES)

        for idx in range(max_pages):
            page_text = reader.pages[idx].extract_text() or ""
            if page_text.strip():
                extracted_paragraphs.append(page_text.strip())

    except ImportError:
        try:
            import PyPDF2
            reader = PyPDF2.PdfReader(io.BytesIO(file_bytes))
            page_count = len(reader.pages)
            max_pages = min(page_count, settings.MAX_PDF_PAGES)

            for idx in range(max_pages):
                page_text = reader.pages[idx].extract_text() or ""
                if page_text.strip():
                    extracted_paragraphs.append(page_text.strip())

        except Exception as err:
            logger.warning(f"PyPDF2 extraction error: {err}")
    except Exception as err:
        logger.warning(f"pypdf extraction error: {err}")

    # Fallback to regex string extraction if pypdf is not installed
    if not extracted_paragraphs:
        try:
            raw_str = file_bytes.decode("latin-1", errors="ignore")
            # Count page markers
            pages_found = len(re.findall(r"/Type\s*/Page\b", raw_str))
            page_count = pages_found if pages_found > 0 else 1

            # Extract text snippets inside parentheses (BT ... ET blocks)
            text_matches = re.findall(r"\((.*?)\)\s*Tj", raw_str)
            if text_matches:
                clean_snippets = [t.strip() for t in text_matches if len(t.strip()) > 3]
                if clean_snippets:
                    extracted_paragraphs.append(" ".join(clean_snippets))

        except Exception as err:
            logger.warning(f"Fallback PDF regex extraction error: {err}")

    full_text = "\n\n".join(extracted_paragraphs).strip()
    return full_text, page_count, ocr_used
