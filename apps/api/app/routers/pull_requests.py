from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app import models
from app.core.config import get_settings
from app.deps import db_session, get_current_user, require_issue_access, require_repository_access
from app.schemas.pull_requests import PullRequestCreateRequest, PullRequestRead
from app.services.pr_service import PullRequestService

router = APIRouter(prefix="/pull-requests", tags=["pull-requests"])


@router.post("", response_model=PullRequestRead, status_code=status.HTTP_201_CREATED)
def create_pull_request(
    payload: PullRequestCreateRequest,
    db: Session = Depends(db_session),
    current_user: models.User = Depends(get_current_user),
) -> PullRequestRead:
    issue = require_issue_access(db, current_user, payload.issue_id)
    repository = require_repository_access(db, current_user, issue.repository_id)
    fix = db.get(models.Fix, payload.fix_id)
    if fix is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Fix not found")
    if fix.repository_id != repository.id:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Fix does not belong to repository")
    pull_request = PullRequestService(db, get_settings()).generate_from_fix(fix, repository, current_user.id)
    db.commit()
    db.refresh(pull_request)
    return PullRequestRead.model_validate(pull_request)
