from sqlalchemy.orm import Session

from app import models
from app.services.id_factory import new_id


def write_audit_log(
    db: Session,
    *,
    action: str,
    entity_type: str,
    entity_id: str | None = None,
    organization_id: str | None = None,
    actor_id: str | None = None,
    metadata: dict | None = None,
    ip_address: str | None = None,
    user_agent: str | None = None,
) -> None:
    db.add(
        models.AuditLog(
            id=new_id("audit"),
            action=action,
            entity_type=entity_type,
            entity_id=entity_id,
            organization_id=organization_id,
            actor_id=actor_id,
            metadata_json=metadata,
            ip_address=ip_address,
            user_agent=user_agent,
        )
    )

