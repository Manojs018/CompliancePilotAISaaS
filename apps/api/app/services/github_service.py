from __future__ import annotations

import base64
import json
from dataclasses import dataclass
from typing import Any
from urllib.parse import quote

import httpx
from sqlalchemy.orm import Session

from app import models
from app.core.config import Settings
from app.services.crypto import decrypt_string, encrypt_string
from app.services.id_factory import new_id


@dataclass
class GitHubSyncResult:
    repositories_synced: int
    account_login: str | None = None
    installation_id: str | None = None


class GitHubService:
    def __init__(self, db: Session, settings: Settings):
        self.db = db
        self.settings = settings

    def build_authorize_url(self, state: str) -> str:
        client_id = self.settings.github_client_id or "demo-client-id"
        scope = ",".join(self.settings.github_scopes)
        redirect_uri = self.settings.github_redirect_uri or "http://localhost:8000/api/v1/integrations/github/callback"
        return (
            "https://github.com/login/oauth/authorize"
            f"?client_id={quote(client_id)}"
            f"&redirect_uri={quote(redirect_uri, safe='')}"
            f"&scope={quote(scope, safe='')}"
            f"&state={quote(state, safe='')}"
        )

    def build_state(self, user_id: str, organization_id: str) -> str:
        payload = {"user_id": user_id, "organization_id": organization_id}
        raw = json.dumps(payload, separators=(",", ":")).encode("utf-8")
        return base64.urlsafe_b64encode(raw).decode("utf-8")

    def parse_state(self, state: str) -> dict[str, str]:
        raw = base64.urlsafe_b64decode(state.encode("utf-8"))
        payload = json.loads(raw.decode("utf-8"))
        return {"user_id": str(payload["user_id"]), "organization_id": str(payload["organization_id"])}

    def exchange_code_for_token(self, code: str) -> dict[str, Any]:
        if not self.settings.github_client_id or not self.settings.github_client_secret:
            raise ValueError("GitHub OAuth is not configured")
        redirect_uri = self.settings.github_redirect_uri or "http://localhost:8000/api/v1/integrations/github/callback"
        response = httpx.post(
            "https://github.com/login/oauth/access_token",
            headers={"Accept": "application/json"},
            data={
                "client_id": self.settings.github_client_id,
                "client_secret": self.settings.github_client_secret,
                "code": code,
                "redirect_uri": redirect_uri,
            },
            timeout=20.0,
        )
        response.raise_for_status()
        return response.json()

    def fetch_user_profile(self, access_token: str) -> dict[str, Any]:
        response = httpx.get(
            "https://api.github.com/user",
            headers=self._auth_headers(access_token),
            timeout=20.0,
        )
        response.raise_for_status()
        return response.json()

    def fetch_user_repositories(self, access_token: str) -> list[dict[str, Any]]:
        response = httpx.get(
            "https://api.github.com/user/repos?per_page=100&sort=updated",
            headers=self._auth_headers(access_token),
            timeout=20.0,
        )
        response.raise_for_status()
        return response.json()

    def sync_user_repositories(self, user_id: str, organization_id: str, access_token: str) -> GitHubSyncResult:
        profile = self.fetch_user_profile(access_token)
        repos = self.fetch_user_repositories(access_token)
        account = self._upsert_account(user_id, profile, organization_id, access_token)
        synced = 0
        for repo in repos:
            if repo.get("archived"):
                continue
            self._upsert_repository(organization_id, repo)
            synced += 1
        self.db.commit()
        return GitHubSyncResult(repositories_synced=synced, account_login=account.github_login, installation_id=account.id)

    def sync_repository(self, repository: models.Repository, access_token: str | None = None) -> models.Repository:
        token = access_token or self._resolve_token_for_repository(repository)
        if not token:
            raise ValueError("No GitHub token available for repository sync")
        response = httpx.get(
            f"https://api.github.com/repos/{repository.full_name}",
            headers=self._auth_headers(token),
            timeout=20.0,
        )
        response.raise_for_status()
        payload = response.json()
        repository.name = payload.get("name") or repository.name
        repository.github_url = payload.get("html_url") or repository.github_url
        repository.default_branch = payload.get("default_branch") or repository.default_branch
        repository.language = payload.get("language") or repository.language
        repository.visibility = payload.get("private") and "private" or "public"
        self.db.add(repository)
        self.db.commit()
        self.db.refresh(repository)
        return repository

    def callback_and_sync(self, code: str, state: str) -> GitHubSyncResult:
        decoded = self.parse_state(state)
        token_response = self.exchange_code_for_token(code)
        access_token = token_response.get("access_token")
        if not access_token:
            raise ValueError("GitHub did not return an access token")
        return self.sync_user_repositories(decoded["user_id"], decoded["organization_id"], access_token)

    def upsert_repository_from_payload(self, organization_id: str, payload: dict[str, Any]) -> models.Repository:
        return self._upsert_repository(organization_id, payload)

    def _upsert_account(self, user_id: str, profile: dict[str, Any], organization_id: str, access_token: str) -> models.GitHubAccount:
        login = profile.get("login") or profile.get("name") or "unknown"
        account = self.db.query(models.GitHubAccount).filter(models.GitHubAccount.user_id == user_id).first()
        encrypted_token = encrypt_string(access_token, self.settings.token_encryption_key)
        if account is None:
            account = models.GitHubAccount(
                id=new_id("ghacc"),
                user_id=user_id,
                organization_id=organization_id,
                github_user_id=str(profile.get("id") or ""),
                github_login=login,
                access_token_ciphertext=encrypted_token,
                scope=",".join(self.settings.github_scopes),
            )
            self.db.add(account)
        else:
            account.organization_id = organization_id
            account.github_user_id = str(profile.get("id") or account.github_user_id)
            account.github_login = login
            account.access_token_ciphertext = encrypted_token
            account.scope = ",".join(self.settings.github_scopes)
            self.db.add(account)
        self.db.flush()
        return account

    def _upsert_repository(self, organization_id: str, payload: dict[str, Any]) -> models.Repository:
        full_name = payload.get("full_name") or payload.get("name")
        if not full_name:
            raise ValueError("Repository payload missing full_name")
        repo = self.db.query(models.Repository).filter(models.Repository.full_name == full_name).first()
        if repo is None:
            repo = models.Repository(
                id=new_id("repo"),
                organization_id=organization_id,
                name=payload.get("name") or full_name.split("/")[-1],
                full_name=full_name,
                github_url=payload.get("html_url") or payload.get("url") or f"https://github.com/{full_name}",
                default_branch=payload.get("default_branch") or "main",
                language=payload.get("language"),
                visibility=payload.get("private") and "private" or "public",
            )
            self.db.add(repo)
        else:
            repo.organization_id = organization_id
            repo.name = payload.get("name") or repo.name
            repo.github_url = payload.get("html_url") or repo.github_url
            repo.default_branch = payload.get("default_branch") or repo.default_branch
            repo.language = payload.get("language") or repo.language
            repo.visibility = payload.get("private") and "private" or repo.visibility
            self.db.add(repo)
        self.db.flush()
        return repo

    def _resolve_token_for_repository(self, repository: models.Repository) -> str | None:
        account = (
            self.db.query(models.GitHubAccount)
            .filter(models.GitHubAccount.organization_id == repository.organization_id)
            .order_by(models.GitHubAccount.created_at.desc())
            .first()
        )
        if not account:
            return None
        return decrypt_string(account.access_token_ciphertext, self.settings.token_encryption_key)

    def _auth_headers(self, token: str) -> dict[str, str]:
        return {
            "Accept": "application/vnd.github+json",
            "Authorization": f"Bearer {token}",
            "X-GitHub-Api-Version": "2022-11-28",
        }
