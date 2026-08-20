import io
import re
import zipfile
import xml.etree.ElementTree as ET
import logging
from typing import Tuple

logger = logging.getLogger("finding_the_news.document_extractor")


def extract_txt_text(file_bytes: bytes) -> str:
    """Safely extracts text from plain TXT files with UTF-8 / fallback encodings."""
    encodings = ["utf-8", "utf-8-sig", "latin-1", "cp1252"]
    for enc in encodings:
        try:
            return file_bytes.decode(enc).strip()
        except UnicodeDecodeError:
            continue
    return file_bytes.decode("utf-8", errors="replace").strip()


def extract_docx_text(file_bytes: bytes) -> str:
    """
    Extracts readable text from Word DOCX documents using python-docx
    or pure Python zip/xml parsing.
    """
    paragraphs = []

    # 1. Try python-docx if installed
    try:
        import docx
        doc = docx.Document(io.BytesIO(file_bytes))
        for p in doc.paragraphs:
            if p.text.strip():
                paragraphs.append(p.text.strip())
        for table in doc.tables:
            for row in table.rows:
                row_text = " | ".join([cell.text.strip() for cell in row.cells if cell.text.strip()])
                if row_text:
                    paragraphs.append(row_text)
        if paragraphs:
            return "\n\n".join(paragraphs)
    except Exception:
        pass

    # 2. Pure Python fallback parsing word/document.xml inside zip
    try:
        with zipfile.ZipFile(io.BytesIO(file_bytes)) as z:
            if "word/document.xml" in z.namelist():
                xml_content = z.read("word/document.xml")
                tree = ET.fromstring(xml_content)
                # Word namespace for text elements
                ns = {"w": "http://schemas.openxmlformats.org/wordprocessingml/2006/main"}
                for p in tree.iter("{http://schemas.openxmlformats.org/wordprocessingml/2006/main}p"):
                    texts = [node.text for node in p.iter("{http://schemas.openxmlformats.org/wordprocessingml/2006/main}t") if node.text]
                    if texts:
                        p_str = "".join(texts).strip()
                        if p_str:
                            paragraphs.append(p_str)
    except Exception as err:
        logger.warning(f"DOCX zip XML parsing failed: {err}")

    return "\n\n".join(paragraphs).strip()


def extract_pptx_text(file_bytes: bytes) -> Tuple[str, int]:
    """
    Extracts readable text from PowerPoint PPTX presentations using python-pptx
    or pure Python zip/xml parsing.
    Returns (extracted_text, slide_count).
    """
    paragraphs = []
    slide_count = 0

    # 1. Try python-pptx if installed
    try:
        import pptx
        prs = pptx.Presentation(io.BytesIO(file_bytes))
        slide_count = len(prs.slides)
        for idx, slide in enumerate(prs.slides, 1):
            slide_texts = []
            for shape in slide.shapes:
                if shape.has_text_frame:
                    for p in shape.text_frame.paragraphs:
                        if p.text.strip():
                            slide_texts.append(p.text.strip())
            if slide_texts:
                paragraphs.append(f"--- Slide {idx} ---")
                paragraphs.extend(slide_texts)
        if paragraphs:
            return "\n\n".join(paragraphs), slide_count
    except Exception:
        pass

    # 2. Pure Python fallback parsing ppt/slides/slide*.xml inside zip
    try:
        with zipfile.ZipFile(io.BytesIO(file_bytes)) as z:
            slide_files = [f for f in z.namelist() if re.match(r"ppt/slides/slide\d+\.xml", f)]
            slide_count = len(slide_files)
            # Sort slide files numerically
            slide_files.sort(key=lambda x: int(re.search(r"\d+", x).group(0)))

            for idx, slide_file in enumerate(slide_files, 1):
                xml_content = z.read(slide_file)
                tree = ET.fromstring(xml_content)
                texts = []
                for node in tree.iter("{http://schemas.openxmlformats.org/drawingml/2006/main}t"):
                    if node.text and node.text.strip():
                        texts.append(node.text.strip())
                if texts:
                    paragraphs.append(f"--- Slide {idx} ---")
                    paragraphs.extend(texts)
    except Exception as err:
        logger.warning(f"PPTX zip XML parsing failed: {err}")

    return "\n\n".join(paragraphs).strip(), slide_count
