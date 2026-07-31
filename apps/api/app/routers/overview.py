from fastapi import APIRouter, Depends
from sqlalchemy import func
from sqlalchemy.orm import Session

from app import models
from app.deps import db_session, get_current_user
from app.schemas.overview import OverviewMetric, OverviewResponse

router = APIRouter(prefix="/overview", tags=["overview"])


@router.get("", response_model=OverviewResponse)
def get_overview(
    db: Session = Depends(db_session),
    current_user: models.User = Depends(get_current_user),
) -> OverviewResponse:
    repo_count = (
        db.query(func.count(models.Repository.id))
        .join(models.Organization)
        .join(models.Membership)
        .filter(models.Membership.user_id == current_user.id)
        .scalar()
        or 0
    )
    open_issues = (
        db.query(func.count(models.Issue.id))
        .join(models.Repository)
        .join(models.Organization)
        .join(models.Membership)
        .filter(models.Membership.user_id == current_user.id)
        .scalar()
        or 0
    )
    risk_score = 100 - min(open_issues * 4, 100)
    compliance_score = 100 - min(max(open_issues - 2, 0) * 3, 100)
    return OverviewResponse(
        risk_score=risk_score,
        compliance_score=compliance_score,
        open_issues=open_issues,
        repositories=repo_count,
        metrics=[
            OverviewMetric(label="Risk score", value=risk_score, delta="+12%"),
            OverviewMetric(label="Compliance score", value=compliance_score, delta="+7%"),
            OverviewMetric(label="Open issues", value=open_issues, delta="-5"),
            OverviewMetric(label="Repositories", value=repo_count, delta="+6"),
        ],
    )
