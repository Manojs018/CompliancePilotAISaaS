from datetime import datetime
from pydantic import BaseModel

from app.schemas.common import ORMBase


class IssueRead(ORMBase):
    id: str
    scan_id: str
    repository_id: str
    category: str
    title: str
    description: str
    severity: str
    status: str
    file_path: str | None = None
    line_start: int | None = None
    line_end: int | None = None
    code_snippet: str | None = None
    root_cause: str | None = None
    recommendation: str | None = None
    cvss_score: float | None = None
    agent_name: str
    metadata_json: dict | None = None
    created_at: datetime


class FixCreate(BaseModel):
    repository_id: str
    issue_id: str | None = None
    title: str
    patch: str
    explanation: str


class FixRead(ORMBase):
    id: str
    repository_id: str
    issue_id: str | None = None
    title: str
    patch: str
    explanation: str
    status: str
    pr_url: str | None = None

