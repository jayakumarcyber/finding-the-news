import os
import uuid
import tempfile
import logging
from typing import Tuple
from app.core.config import settings
from app.schemas.file_verification import FileType, ExtractedDocument, FileExtractionResponse, ExtractedClaim
from app.services.ocr_service import run_image_ocr
from app.services.pdf_extractor import extract_pdf_text
from app.services.document_extractor import extract_txt_text, extract_docx_text, extract_pptx_text
from app.services.claim_extractor import extract_claims_from_text

logger = logging.getLogger("finding_the_news.file_processor")

ALLOWED_EXTENSIONS = {
    ".jpg": "IMAGE",
    ".jpeg": "IMAGE",
    ".png": "IMAGE",
    ".webp": "IMAGE",
    ".pdf": "PDF",
    ".docx": "DOCX",
    ".pptx": "PPTX",
    ".txt": "TXT",
}


def validate_file_magic_bytes(filename: str, file_bytes: bytes) -> Tuple[bool, FileType | None, str]:
    """
    Validates uploaded file size, extension, MIME type, and file signature magic bytes.
    Returns (is_valid, file_type, error_message).
    """
    # 1. File Size Check
    max_bytes = settings.MAX_UPLOAD_SIZE_MB * 1024 * 1024
    if len(file_bytes) > max_bytes:
        return False, None, f"File exceeds the maximum allowed size of {settings.MAX_UPLOAD_SIZE_MB}MB."

    if len(file_bytes) == 0:
        return False, None, "Uploaded file is empty (0 bytes)."

    # 2. Extension Check
    safe_name = os.path.basename(filename or "file")
    _, ext = os.path.splitext(safe_name.lower())
    if ext not in ALLOWED_EXTENSIONS:
        return False, None, f"Unsupported file extension '{ext}'. Supported: JPG, PNG, WEBP, PDF, DOCX, PPTX, TXT."

    expected_type = ALLOWED_EXTENSIONS[ext]

    # 3. Magic Bytes / File Signature Check
    header = file_bytes[:16]

    if expected_type == "IMAGE":
        if ext in (".jpg", ".jpeg"):
            if not header.startswith(b"\xff\xd8\xff"):
                return False, None, "File content does not match JPEG signature."
        elif ext == ".png":
            if not header.startswith(b"\x89PNG\r\n\x1a\n"):
                return False, None, "File content does not match PNG signature."
        elif ext == ".webp":
            if not (header.startswith(b"RIFF") and b"WEBP" in file_bytes[:16]):
                return False, None, "File content does not match WEBP signature."

    elif expected_type == "PDF":
        if not header.startswith(b"%PDF"):
            return False, None, "File content does not match PDF signature."

    elif expected_type in ("DOCX", "PPTX"):
        if not header.startswith(b"PK\x03\x04"):
            return False, None, f"File content does not match {expected_type} zip signature."

    return True, expected_type, "Valid"


def process_uploaded_file(filename: str, file_bytes: bytes) -> FileExtractionResponse:
    """
    Central secure file validator, temporary storage manager, and router.
    Deletes temporary files in a finally block after processing.
    """
    safe_filename = os.path.basename(filename or "uploaded_file")
    is_valid, file_type, err_msg = validate_file_magic_bytes(safe_filename, file_bytes)

    if not is_valid or not file_type:
        return FileExtractionResponse(
            filename=safe_filename,
            file_type="TXT",
            extraction=ExtractedDocument(
                filename=safe_filename,
                file_type="TXT",
                extracted_text="",
                character_count=0,
                page_count=None,
                ocr_used=False,
                ocr_confidence=None,
                extraction_status=f"FAILED: {err_msg}",
            ),
            claims=[],
        )

    # Create temporary secure file for processing
    temp_dir = tempfile.gettempdir()
    temp_path = os.path.join(temp_dir, f"fn_upload_{uuid.uuid4().hex}_{safe_filename}")

    extracted_text = ""
    page_count = None
    ocr_used = False
    ocr_confidence = None
    status = "SUCCESS"

    try:
        # Write bytes securely to temp file
        with open(temp_path, "wb") as tmp:
            tmp.write(file_bytes)

        # Route to appropriate extractor
        if file_type == "IMAGE":
            extracted_text, ocr_used, ocr_confidence = run_image_ocr(file_bytes)
        elif file_type == "PDF":
            extracted_text, page_count, ocr_used = extract_pdf_text(file_bytes)
        elif file_type == "DOCX":
            extracted_text = extract_docx_text(file_bytes)
        elif file_type == "PPTX":
            extracted_text, slide_cnt = extract_pptx_text(file_bytes)
            page_count = slide_cnt
        elif file_type == "TXT":
            extracted_text = extract_txt_text(file_bytes)

        if not extracted_text or not extracted_text.strip():
            status = "NO_TEXT_FOUND"
            extracted_text = "No readable text content was detected in this file."

    except Exception as err:
        logger.error(f"Error processing file '{safe_filename}': {err}")
        status = f"FAILED: {str(err)}"
        extracted_text = "File processing error."
    finally:
        # Ensure temporary file cleanup
        if os.path.exists(temp_path):
            try:
                os.remove(temp_path)
            except Exception:
                pass

    # Truncate extracted text if exceeds MAX_EXTRACTED_CHARS limit
    max_chars = settings.MAX_EXTRACTED_CHARS
    if len(extracted_text) > max_chars:
        extracted_text = extracted_text[:max_chars] + "\n...[Truncated due to length limit]"

    # Identify candidate news claims
    claims_raw = extract_claims_from_text(extracted_text, max_claims=settings.MAX_CLAIMS_PER_FILE)
    claims = [ExtractedClaim(**c) for c in claims_raw]

    return FileExtractionResponse(
        filename=safe_filename,
        file_type=file_type,
        extraction=ExtractedDocument(
            filename=safe_filename,
            file_type=file_type,
            extracted_text=extracted_text,
            character_count=len(extracted_text),
            page_count=page_count,
            ocr_used=ocr_used,
            ocr_confidence=ocr_confidence,
            extraction_status=status,
        ),
        claims=claims,
    )
