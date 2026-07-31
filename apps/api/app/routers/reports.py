from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app import models
from app.deps import db_session, get_current_user, require_organization_access
from app.schemas.reports import ReportCreate, ReportRead
from app.services.report_service import ReportService

router = APIRouter(prefix="/reports", tags=["reports"])


@router.get("", response_model=list[ReportRead])
def list_reports(db: Session = Depends(db_session), current_user: models.User = Depends(get_current_user)) -> list[ReportRead]:
    rows = db.query(models.Report).join(models.Organization).join(models.Membership).filter(models.Membership.user_id == current_user.id).order_by(models.Report.created_at.desc()).all()
    return [ReportRead.model_validate(row) for row in rows]


@router.post("", response_model=ReportRead, status_code=status.HTTP_201_CREATED)
def create_report(
    payload: ReportCreate,
    db: Session = Depends(db_session),
    current_user: models.User = Depends(get_current_user),
) -> ReportRead:
    require_organization_access(db, current_user, payload.organization_id)
    if not db.get(models.Scan, payload.scan_id):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Scan not found")
    report = ReportService(db).create_report(
        organization_id=payload.organization_id,
        scan_id=payload.scan_id,
        title=payload.title,
        report_type=payload.type,
        report_format=payload.format,
        storage_url=payload.storage_url,
    )
    db.commit()
    db.refresh(report)
    return ReportRead.model_validate(report)
