from fastapi import APIRouter, UploadFile, File, Form, HTTPException, status
from typing import Optional
from app.schemas.file_verification import FileExtractionResponse
from app.schemas.search import SearchRequest
from app.schemas.verification import PipelineVerificationResponse
from app.services.file_processor import process_uploaded_file
from app.api.routes.verify import verify_claim_pipeline

router = APIRouter()


@router.post(
    "/file",
    response_model=FileExtractionResponse,
    status_code=status.HTTP_200_OK,
    summary="Upload and extract text & news claims from news screenshots or documents",
    description="Validates file size (10MB limit), magic bytes signature, extracts text via OCR or document parsers (JPG, PNG, WEBP, PDF, DOCX, PPTX, TXT), and identifies candidate news claim statements for user review.",
)
async def verify_file_extraction(file: UploadFile = File(...)):
    """
    POST /api/v1/verify/file endpoint handler.
    Extracts text and news claims from uploaded screenshot or document.
    Does NOT return a final verdict (user must review claim first).
    """
    if not file or not file.filename:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded file is missing or invalid.",
        )

    try:
        contents = await file.read()
        response = process_uploaded_file(file.filename, contents)

        if response.extraction.extraction_status.startswith("FAILED"):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=response.extraction.extraction_status,
            )

        return response
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred while processing the uploaded file: {str(e)}",
        )


@router.post(
    "/file-and-claim",
    response_model=PipelineVerificationResponse,
    status_code=status.HTTP_200_OK,
    summary="Execute full verification pipeline on confirmed claim extracted from file",
    description="Runs full search, source collection, deep article extraction, and AI evidence verdict pipeline for a claim extracted from an uploaded document.",
)
async def verify_file_and_claim(
    file: Optional[UploadFile] = File(None),
    claim: Optional[str] = Form(None),
):
    """
    POST /api/v1/verify/file-and-claim endpoint handler.
    """
    target_claim = claim.strip() if claim else None

    # If claim was not directly supplied, extract it from uploaded file
    if not target_claim and file:
        contents = await file.read()
        extraction_res = process_uploaded_file(file.filename, contents)
        if extraction_res.claims:
            target_claim = extraction_res.claims[0].text

    if not target_claim or len(target_claim) < 10:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A valid news claim statement (at least 10 characters) must be supplied or extracted from file.",
        )

    # Reuse existing verification pipeline (POST /api/v1/verify)
    search_req = SearchRequest(claim=target_claim)
    return await verify_claim_pipeline(search_req)
