from datetime import datetime

from app.schemas.common import ORMBase


class AgentStatusRead(ORMBase):
    id: str
    scan_id: str
    name: str
    status: str
    started_at: datetime | None = None
    completed_at: datetime | None = None
    output: dict | None = None
