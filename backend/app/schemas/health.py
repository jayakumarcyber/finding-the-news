from pydantic import BaseModel


class HealthResponse(BaseModel):
    """Health check endpoint response schema."""

    status: str
    service: str
    version: str
