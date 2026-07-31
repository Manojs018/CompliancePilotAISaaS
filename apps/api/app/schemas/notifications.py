from datetime import datetime

from pydantic import BaseModel

from app.schemas.common import ORMBase


class NotificationCreate(BaseModel):
    organization_id: str
    channel: str
    target: str
    enabled: bool = True


class NotificationRead(ORMBase):
    id: str
    organization_id: str
    channel: str
    target: str
    enabled: bool
    created_at: datetime
