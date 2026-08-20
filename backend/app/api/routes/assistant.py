from fastapi import APIRouter, HTTPException, status
from app.schemas.assistant import AssistantRequest, AssistantResponse
from app.services.assistant_service import VoiceAssistantService

router = APIRouter()


@router.post(
    "/ask",
    response_model=AssistantResponse,
    status_code=status.HTTP_200_OK,
    summary="Ask a grounded follow-up question about a verification result",
    description="Receives user voice or text question alongside the active verification result context, and synthesizes a concise, evidence-grounded answer for voice assistant audio playback.",
)
async def ask_verification_assistant(request: AssistantRequest):
    """
    POST /api/v1/assistant/ask endpoint handler.
    """
    question_text = request.question.strip()
    if not question_text:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Follow-up question cannot be empty.",
        )

    if not request.verification_result:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Verification result context is required.",
        )

    try:
        response = await VoiceAssistantService.ask_assistant(question_text, request.verification_result)
        return response
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred while generating assistant response: {str(e)}",
        )
