from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app import models
from app.deps import db_session, get_current_user, require_organization_access
from app.schemas.organizations import MembershipRead, OrganizationCreate, OrganizationRead
from app.services.audit import write_audit_log
from app.services.id_factory import new_id

router = APIRouter(prefix="/organizations", tags=["organizations"])


@router.get("", response_model=list[OrganizationRead])
def list_organizations(
    db: Session = Depends(db_session),
    current_user: models.User = Depends(get_current_user),
) -> list[OrganizationRead]:
    rows = (
        db.query(models.Organization)
        .join(models.Membership)
        .filter(models.Membership.user_id == current_user.id)
        .order_by(models.Organization.created_at.desc())
        .all()
    )
    return [OrganizationRead.model_validate(row) for row in rows]


@router.post("", response_model=OrganizationRead, status_code=status.HTTP_201_CREATED)
def create_organization(
    payload: OrganizationCreate,
    db: Session = Depends(db_session),
    current_user: models.User = Depends(get_current_user),
) -> OrganizationRead:
    if db.query(models.Organization).filter(models.Organization.slug == payload.slug).first():
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Slug already exists")
    org = models.Organization(id=new_id("org"), name=payload.name, slug=payload.slug)
    membership = models.Membership(id=new_id("mem"), user=current_user, organization=org, role=models.Role.OWNER)
    db.add_all([org, membership])
    write_audit_log(db, action="organization.created", entity_type="organization", entity_id=org.id, organization_id=org.id, actor_id=current_user.id)
    db.commit()
    db.refresh(org)
    return OrganizationRead.model_validate(org)


@router.get("/{organization_id}/members", response_model=list[MembershipRead])
def list_members(
    organization_id: str,
    db: Session = Depends(db_session),
    current_user: models.User = Depends(get_current_user),
) -> list[MembershipRead]:
    require_organization_access(db, current_user, organization_id)
    rows = db.query(models.Membership).filter(models.Membership.organization_id == organization_id).all()
    return [MembershipRead.model_validate(row) for row in rows]
