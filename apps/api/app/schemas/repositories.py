from datetime import datetime

from pydantic import BaseModel, HttpUrl

from app.schemas.common import ORMBase


class RepositoryCreate(BaseModel):
    organization_id: str
    name: str
    full_name: str
    github_url: str
    default_branch: str = "main"
    language: str | None = None
    visibility: str = "private"


class RepositoryRead(ORMBase):
    id: str
    organization_id: str
    name: str
    full_name: str
    github_url: str
    default_branch: str
    language: str | None = None
    visibility: str
    last_scan_at: datetime | None = None


class RepositoryConnectRequest(BaseModel):
    github_installation_id: str | None = None
    github_url: HttpUrl
    organization_id: str
