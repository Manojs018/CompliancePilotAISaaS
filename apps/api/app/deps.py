from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from jose import JWTError, jwt
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.db.session import get_db
from app import models

bearer_scheme = HTTPBearer(auto_error=False)


def db_session() -> Session:
    yield from get_db()


def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    db: Session = Depends(db_session),
) -> models.User:
    if credentials is None:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Missing token")
    settings = get_settings()
    try:
        payload = jwt.decode(credentials.credentials, settings.jwt_secret, algorithms=[settings.jwt_algorithm])
        user_id = payload.get("sub")
        if not user_id:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")
    except JWTError as exc:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token") from exc
    user = db.get(models.User, user_id)
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found")
    return user


def get_accessible_organization_ids(db: Session, user_id: str) -> list[str]:
    rows = db.query(models.Membership.organization_id).filter(models.Membership.user_id == user_id).all()
    return [row[0] for row in rows]


def require_organization_access(db: Session, user: models.User, organization_id: str) -> models.Organization:
    org = (
        db.query(models.Organization)
        .join(models.Membership)
        .filter(models.Organization.id == organization_id, models.Membership.user_id == user.id)
        .first()
    )
    if not org:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Organization not found")
    return org


def require_repository_access(db: Session, user: models.User, repository_id: str) -> models.Repository:
    repo = (
        db.query(models.Repository)
        .join(models.Organization)
        .join(models.Membership)
        .filter(models.Repository.id == repository_id, models.Membership.user_id == user.id)
        .first()
    )
    if not repo:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Repository not found")
    return repo


def require_scan_access(db: Session, user: models.User, scan_id: str) -> models.Scan:
    scan = (
        db.query(models.Scan)
        .join(models.Organization)
        .join(models.Membership)
        .filter(models.Scan.id == scan_id, models.Membership.user_id == user.id)
        .first()
    )
    if not scan:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Scan not found")
    return scan


def require_issue_access(db: Session, user: models.User, issue_id: str) -> models.Issue:
    issue = (
        db.query(models.Issue)
        .join(models.Repository)
        .join(models.Organization)
        .join(models.Membership)
        .filter(models.Issue.id == issue_id, models.Membership.user_id == user.id)
        .first()
    )
    if not issue:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Issue not found")
    return issue
