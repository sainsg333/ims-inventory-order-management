from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func, select
from sqlalchemy.orm import Session
from app.core.config import get_settings
from app.core.security import create_token, decode_token, hash_password, verify_password
from app.database.session import get_db
from app.dependencies.auth import current_user
from app.models import Role, User
from app.schemas.common import ApiResponse
from app.schemas.domain import BootstrapAdminRequest, LoginRequest, TokenPair, UserRead

router = APIRouter(prefix="/auth", tags=["auth"])
settings = get_settings()


@router.post("/login", response_model=ApiResponse[TokenPair])
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    user = db.scalars(select(User).where(User.email == payload.email)).first()
    if not user or not verify_password(payload.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    tokens = TokenPair(
        access_token=create_token(str(user.id), "access", minutes=settings.access_token_minutes),
        refresh_token=create_token(str(user.id), "refresh", days=settings.refresh_token_days),
    )
    return ApiResponse(message="Login successful", data=tokens)


@router.post("/bootstrap", response_model=ApiResponse[TokenPair], status_code=201)
def bootstrap_admin(payload: BootstrapAdminRequest, db: Session = Depends(get_db)):
    existing_users = db.scalar(select(func.count()).select_from(User)) or 0
    if existing_users > 0:
        raise HTTPException(status_code=409, detail="Initial administrator already exists")
    user = User(email=payload.email, full_name=payload.full_name, role=Role.ADMIN, hashed_password=hash_password(payload.password))
    db.add(user)
    db.commit()
    db.refresh(user)
    tokens = TokenPair(
        access_token=create_token(str(user.id), "access", minutes=settings.access_token_minutes),
        refresh_token=create_token(str(user.id), "refresh", days=settings.refresh_token_days),
    )
    return ApiResponse(message="Initial administrator created", data=tokens)


@router.post("/refresh", response_model=ApiResponse[TokenPair])
def refresh(refresh_token: str):
    try:
        subject = decode_token(refresh_token, "refresh")
    except ValueError as exc:
        raise HTTPException(status_code=401, detail="Invalid refresh token") from exc
    return ApiResponse(message="Token refreshed", data=TokenPair(access_token=create_token(subject, "access", minutes=settings.access_token_minutes), refresh_token=refresh_token))


@router.get("/me", response_model=ApiResponse[UserRead])
def me(user: User = Depends(current_user)):
    return ApiResponse(message="Current user", data=user)
