from datetime import datetime

from pydantic import BaseModel

from app.schemas.common import ORMBase


class PullRequestCreateRequest(BaseModel):
    issue_id: str
    fix_id: str


class PullRequestRead(ORMBase):
    id: str
    fix_id: str
    repository_id: str
    branch_name: str
    base_branch: str
    title: str
    body: str
    status: str
    pr_url: str | None = None
    artifact_path: str | None = None
    created_at: datetime
