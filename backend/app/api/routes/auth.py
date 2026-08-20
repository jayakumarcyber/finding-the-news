from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import select
from app.db.database import get_db, init_db
from app.db.models import User
from app.schemas.auth import (
    UserRegisterRequest,
    UserLoginRequest,
    TokenResponse,
    UserProfileResponse,
)
from app.core.security import hash_password, verify_password, create_access_token
from app.api.deps import get_current_user

router = APIRouter()

# Ensure DB tables are initialized
init_db()


@router.post(
    "/register",
    response_model=UserProfileResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Register a new user account",
    description="Registers a new user with email, display name, and securely hashed password. Email must be unique.",
)
def register_user(
    request: UserRegisterRequest,
    db: Session = Depends(get_db),
):
    """POST /api/v1/auth/register endpoint handler."""
    email_clean = request.email.strip().lower()

    # Check if user already exists
    existing_user = db.scalar(select(User).where(User.email == email_clean))
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="An account with this email address already exists.",
        )

    # Hash password securely
    hashed_pwd = hash_password(request.password)

    user_obj = User(
        email=email_clean,
        password_hash=hashed_pwd,
        display_name=request.display_name.strip(),
        is_active=True,
    )
    db.add(user_obj)
    db.commit()
    db.refresh(user_obj)

    return UserProfileResponse(
        id=user_obj.id,
        email=user_obj.email,
        display_name=user_obj.display_name,
        created_at=user_obj.created_at,
    )


@router.post(
    "/login",
    response_model=TokenResponse,
    status_code=status.HTTP_200_OK,
    summary="Log in to user account and receive JWT token",
    description="Authenticates user credentials and returns an OAuth2-compatible JWT access token.",
)
def login_user(
    request: UserLoginRequest,
    db: Session = Depends(get_db),
):
    """POST /api/v1/auth/login endpoint handler."""
    email_clean = request.email.strip().lower()
    user = db.scalar(select(User).where(User.email == email_clean, User.is_active == True))

    # Generic authentication error message to prevent account enumeration
    if not user or not verify_password(request.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    access_token = create_access_token(subject=user.id)

    return TokenResponse(
        access_token=access_token,
        token_type="bearer",
    )


@router.get(
    "/me",
    response_model=UserProfileResponse,
    status_code=status.HTTP_200_OK,
    summary="Get current authenticated user profile",
    description="Retrieves public profile details for the authenticated user based on JWT token.",
)
def get_authenticated_user_profile(
    current_user: User = Depends(get_current_user),
):
    """GET /api/v1/auth/me endpoint handler."""
    return UserProfileResponse(
        id=current_user.id,
        email=current_user.email,
        display_name=current_user.display_name,
        created_at=current_user.created_at,
    )


@router.post(
    "/logout",
    status_code=status.HTTP_200_OK,
    summary="Log out of user session",
    description="Stateless token session logout notification.",
)
def logout_user():
    """POST /api/v1/auth/logout endpoint handler."""
    return {
        "success": True,
        "message": "User session logged out successfully.",
    }
