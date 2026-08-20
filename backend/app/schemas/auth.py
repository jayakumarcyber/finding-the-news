from pydantic import BaseModel, EmailStr, Field
from datetime import datetime
from typing import Optional


class UserRegisterRequest(BaseModel):
    """Payload for user registration endpoint."""

    email: EmailStr = Field(..., description="User email address.")
    password: str = Field(..., min_length=8, max_length=128, description="User password (min 8 chars).")
    display_name: str = Field(..., min_length=2, max_length=100, description="Display name for account.")


class UserLoginRequest(BaseModel):
    """Payload for user login endpoint."""

    email: EmailStr = Field(..., description="User email address.")
    password: str = Field(..., description="User password.")


class TokenResponse(BaseModel):
    """OAuth2 Bearer token response payload."""

    access_token: str
    token_type: str = "bearer"


class UserProfileResponse(BaseModel):
    """Public user profile response payload (never exposes password hash)."""

    id: str
    email: str
    display_name: str
    created_at: datetime
