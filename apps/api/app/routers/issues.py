from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app import models
from app.deps import db_session, get_current_user, require_issue_access, require_repository_access
from app.schemas.issues import FixCreate, FixRead, IssueRead
from app.services.fix_service import FixService

router = APIRouter(prefix="/issues", tags=["issues"])


@router.get("", response_model=list[IssueRead])
def list_issues(
    db: Session = Depends(db_session),
    current_user: models.User = Depends(get_current_user),
    severity: str | None = Query(default=None),
    category: str | None = Query(default=None),
    repository_id: str | None = Query(default=None),
    status_filter: str | None = Query(default=None, alias="status"),
) -> list[IssueRead]:
    query = db.query(models.Issue).join(models.Repository).join(models.Organization).join(models.Membership)
    query = query.filter(models.Membership.user_id == current_user.id)
    if severity:
        query = query.filter(models.Issue.severity == severity)
    if category:
        query = query.filter(models.Issue.category == category)
    if repository_id:
        query = query.filter(models.Issue.repository_id == repository_id)
    if status_filter:
        query = query.filter(models.Issue.status == status_filter)
    rows = query.order_by(models.Issue.created_at.desc()).all()
    return [IssueRead.model_validate(row) for row in rows]


@router.get("/{issue_id}", response_model=IssueRead)
def get_issue(issue_id: str, db: Session = Depends(db_session), current_user: models.User = Depends(get_current_user)) -> IssueRead:
    issue = require_issue_access(db, current_user, issue_id)
    return IssueRead.model_validate(issue)


@router.post("/fixes", response_model=FixRead, status_code=status.HTTP_201_CREATED)
def create_fix(
    payload: FixCreate,
    db: Session = Depends(db_session),
    current_user: models.User = Depends(get_current_user),
) -> FixRead:
    require_repository_access(db, current_user, payload.repository_id)
    fix = FixService(db).create_fix(
        repository_id=payload.repository_id,
        issue_id=payload.issue_id,
        title=payload.title,
        patch=payload.patch,
        explanation=payload.explanation,
    )
    db.commit()
    db.refresh(fix)
    return FixRead.model_validate(fix)
