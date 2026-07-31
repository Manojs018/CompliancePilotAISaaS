from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app import models
from app.deps import db_session, get_current_user, require_organization_access, require_repository_access
from app.schemas.repositories import RepositoryConnectRequest, RepositoryCreate, RepositoryRead
from app.services.id_factory import new_id

router = APIRouter(prefix="/repositories", tags=["repositories"])


@router.get("", response_model=list[RepositoryRead])
def list_repositories(
    db: Session = Depends(db_session),
    current_user: models.User = Depends(get_current_user),
) -> list[RepositoryRead]:
    rows = (
        db.query(models.Repository)
        .join(models.Organization)
        .join(models.Membership)
        .filter(models.Membership.user_id == current_user.id)
        .order_by(models.Repository.created_at.desc())
        .all()
    )
    return [RepositoryRead.model_validate(row) for row in rows]


@router.post("", response_model=RepositoryRead, status_code=status.HTTP_201_CREATED)
def create_repository(
    payload: RepositoryCreate,
    db: Session = Depends(db_session),
    current_user: models.User = Depends(get_current_user),
) -> RepositoryRead:
    require_organization_access(db, current_user, payload.organization_id)
    repo = models.Repository(
        id=new_id("repo"),
        organization_id=payload.organization_id,
        name=payload.name,
        full_name=payload.full_name,
        github_url=payload.github_url,
        default_branch=payload.default_branch,
        language=payload.language,
        visibility=payload.visibility,
    )
    db.add(repo)
    db.commit()
    db.refresh(repo)
    return RepositoryRead.model_validate(repo)


@router.post("/connect", response_model=RepositoryRead, status_code=status.HTTP_201_CREATED)
def connect_repository(
    payload: RepositoryConnectRequest,
    db: Session = Depends(db_session),
    current_user: models.User = Depends(get_current_user),
) -> RepositoryRead:
    organization = require_organization_access(db, current_user, payload.organization_id)
    github_url = str(payload.github_url)
    name = github_url.rstrip("/").split("/")[-1]
    full_name = f"{organization.slug}/{name}"

    existing = (
        db.query(models.Repository)
        .filter(
            models.Repository.organization_id == payload.organization_id,
            (models.Repository.github_url == github_url) | (models.Repository.full_name == full_name),
        )
        .first()
    )
    if existing:
        return RepositoryRead.model_validate(existing)

    repo = models.Repository(
        id=new_id("repo"),
        organization_id=payload.organization_id,
        name=name,
        full_name=full_name,
        github_url=github_url,
        default_branch="main",
        visibility="private",
    )
    db.add(repo)
    db.commit()
    db.refresh(repo)
    return RepositoryRead.model_validate(repo)
