from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app import models
from app.core.security import create_access_token, create_refresh_token, hash_password, verify_password
from app.deps import db_session, get_current_user
from app.schemas.auth import SessionUserResponse, TokenResponse, UserCreate, UserLogin, UserRead
from app.services.id_factory import new_id
from app.services.audit import write_audit_log

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/register", response_model=SessionUserResponse)
def register(payload: UserCreate, db: Session = Depends(db_session)) -> SessionUserResponse:
    if db.query(models.User).filter(models.User.email == payload.email).first():
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Email already exists")

    user = models.User(
        id=new_id("user"),
        email=payload.email,
        name=payload.name,
        password_hash=hash_password(payload.password),
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return SessionUserResponse(user=UserRead.model_validate(user))


@router.post("/login", response_model=TokenResponse)
def login(payload: UserLogin, db: Session = Depends(db_session)) -> TokenResponse:
    user = db.query(models.User).filter(models.User.email == payload.email).first()
    if not user or not user.password_hash or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")
    return TokenResponse(
        access_token=create_access_token(user.id),
        refresh_token=create_refresh_token(user.id),
    )


@router.get("/me", response_model=SessionUserResponse)
def me(current_user: models.User = Depends(get_current_user)) -> SessionUserResponse:
    return SessionUserResponse(user=UserRead.model_validate(current_user))

