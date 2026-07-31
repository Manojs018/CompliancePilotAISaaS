from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app import models
from app.deps import db_session, get_current_user, require_organization_access
from app.schemas.notifications import NotificationCreate, NotificationRead
from app.services.id_factory import new_id

router = APIRouter(prefix="/notifications", tags=["notifications"])


@router.get("", response_model=list[NotificationRead])
def list_notifications(db: Session = Depends(db_session), current_user: models.User = Depends(get_current_user)) -> list[NotificationRead]:
    rows = db.query(models.Notification).join(models.Organization).join(models.Membership).filter(models.Membership.user_id == current_user.id).order_by(models.Notification.created_at.desc()).all()
    return [NotificationRead.model_validate(row) for row in rows]


@router.post("", response_model=NotificationRead, status_code=status.HTTP_201_CREATED)
def create_notification(
    payload: NotificationCreate,
    db: Session = Depends(db_session),
    current_user: models.User = Depends(get_current_user),
) -> NotificationRead:
    require_organization_access(db, current_user, payload.organization_id)
    notification = models.Notification(
        id=new_id("notif"),
        organization_id=payload.organization_id,
        channel=payload.channel,
        target=payload.target,
        enabled=payload.enabled,
    )
    db.add(notification)
    db.commit()
    db.refresh(notification)
    return NotificationRead.model_validate(notification)
