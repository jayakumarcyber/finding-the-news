from pydantic import BaseModel, Field
from typing import List, Optional, Literal

FileType = Literal["IMAGE", "PDF", "DOCX", "PPTX", "TXT"]


class ExtractedClaim(BaseModel):
    """Identified news claim candidate schema."""

    text: str
    relevance_score: float = Field(..., ge=0.0, le=1.0)


class ExtractedDocument(BaseModel):
    """Normalized document text extraction schema."""

    filename: str
    file_type: FileType
    extracted_text: str
    character_count: int = 0
    page_count: Optional[int] = None
    ocr_used: bool = False
    ocr_confidence: Optional[float] = None
    extraction_status: str = Field(
        ...,
        description="Status: SUCCESS, NO_TEXT_FOUND, PARTIAL, FAILED, UNSUPPORTED"
    )


class FileExtractionResponse(BaseModel):
    """File upload text & claim extraction response schema."""

    filename: str
    file_type: FileType
    extraction: ExtractedDocument
    claims: List[ExtractedClaim] = Field(default_factory=list)
