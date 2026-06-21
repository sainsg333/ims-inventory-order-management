from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from app.core.security import hash_password
from app.database.session import get_db
from app.dependencies.auth import require_roles
from app.models import Role, User
from app.schemas.common import ApiResponse
from app.schemas.domain import UserCreate, UserRead

router = APIRouter(prefix="/users", tags=["users"])


@router.get("", response_model=ApiResponse[list[UserRead]])
def list_users(db: Session = Depends(get_db), _=Depends(require_roles(Role.ADMIN))):
    users = db.scalars(select(User).order_by(User.created_at.desc())).all()
    return ApiResponse(message="Users retrieved", data=users)


@router.post("", response_model=ApiResponse[UserRead], status_code=201)
def create_user(payload: UserCreate, db: Session = Depends(get_db), _=Depends(require_roles(Role.ADMIN))):
    user = User(email=payload.email, full_name=payload.full_name, role=payload.role, hashed_password=hash_password(payload.password))
    db.add(user)
    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(status_code=409, detail="User email already exists") from exc
    db.refresh(user)
    return ApiResponse(message="User created", data=user)
