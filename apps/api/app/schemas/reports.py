from datetime import datetime
from pydantic import BaseModel

from app.schemas.common import ORMBase


class ReportCreate(BaseModel):
    organization_id: str
    scan_id: str
    type: str
    format: str
    title: str
    storage_url: str | None = None


class ReportRead(ORMBase):
    id: str
    organization_id: str
    scan_id: str
    type: str
    format: str
    title: str
    storage_url: str | None = None
    created_at: datetime

