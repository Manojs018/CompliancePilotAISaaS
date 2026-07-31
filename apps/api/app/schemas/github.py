from __future__ import annotations

from datetime import datetime

from pydantic import BaseModel

from app.schemas.common import ORMBase


class GitHubSyncRequest(BaseModel):
    organization_id: str


class GitHubCallbackRequest(BaseModel):
    code: str
    state: str


class GitHubAuthUrlResponse(BaseModel):
    auth_url: str
    state: str


class GitHubSyncResponse(BaseModel):
    repositories_synced: int
    account_login: str | None = None
    installation_id: str | None = None


class GitHubAccountRead(ORMBase):
    id: str
    user_id: str
    organization_id: str
    github_user_id: str
    github_login: str
    scope: str
    created_at: datetime
