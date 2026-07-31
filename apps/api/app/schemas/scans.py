from datetime import datetime
from pydantic import BaseModel

from app.schemas.common import ORMBase


class ScanCreate(BaseModel):
    organization_id: str
    repository_id: str
    commit_sha: str | None = None


class ScanRead(ORMBase):
    id: str
    organization_id: str
    repository_id: str
    status: str
    risk_score: int
    compliance_score: int
    started_at: datetime | None = None
    completed_at: datetime | None = None
    summary: str | None = None
    commit_sha: str | None = None


class AgentRunRead(ORMBase):
    id: str
    scan_id: str
    name: str
    status: str
    started_at: datetime | None = None
    completed_at: datetime | None = None
    output: dict | None = None

