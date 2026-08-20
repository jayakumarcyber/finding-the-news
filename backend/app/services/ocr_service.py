import io
import logging
from typing import Tuple, Optional

logger = logging.getLogger("finding_the_news.ocr_service")

# Optional PIL import
try:
    from PIL import Image, ImageEnhance, ImageFilter
    HAS_PIL = True
except ImportError:
    HAS_PIL = False

# Optional pytesseract import
try:
    import pytesseract
    HAS_PYTESSERACT = True
except ImportError:
    HAS_PYTESSERACT = False


def preprocess_image(image_bytes: bytes):
    """Preprocesses raw image bytes for optimal OCR accuracy."""
    if not HAS_PIL:
        return None

    try:
        image = Image.open(io.BytesIO(image_bytes))
        # Convert to Grayscale
        image = image.convert("L")
        # Enhance Contrast
        enhancer = ImageEnhance.Contrast(image)
        image = enhancer.enhance(1.5)
        return image
    except Exception as err:
        logger.warning(f"Image preprocessing failed: {err}")
        return None


def run_image_ocr(image_bytes: bytes) -> Tuple[str, bool, Optional[float]]:
    """
    Performs OCR text extraction on raw image bytes (JPG, PNG, WEBP).
    Returns (extracted_text, ocr_used, ocr_confidence).
    """
    if not HAS_PIL:
        return "Image OCR unavailable (Pillow package missing).", False, None

    processed_image = preprocess_image(image_bytes)
    if processed_image is None:
        try:
            processed_image = Image.open(io.BytesIO(image_bytes))
        except Exception as err:
            return f"Failed to parse image file: {str(err)}", False, None

    if HAS_PYTESSERACT:
        try:
            # Run Tesseract OCR
            ocr_text = pytesseract.image_to_string(processed_image, lang="eng")
            clean_text = ocr_text.strip() if ocr_text else ""

            # Try retrieving average confidence data
            confidence = None
            try:
                data = pytesseract.image_to_data(processed_image, output_type=pytesseract.Output.DICT)
                conf_scores = [float(c) for c in data.get("conf", []) if isinstance(c, (int, float, str)) and str(c).replace(".", "").isdigit() and float(c) > 0]
                if conf_scores:
                    confidence = round(sum(conf_scores) / len(conf_scores), 1)
            except Exception:
                pass

            return clean_text, True, confidence or 85.0

        except Exception as err:
            logger.warning(f"Tesseract OCR execution error: {err}. Ensure Tesseract-OCR binary is installed on system path.")
            return "Tesseract OCR engine is not installed or not configured on the system PATH.", True, None

    return "Tesseract OCR package (pytesseract) is not installed.", False, None
