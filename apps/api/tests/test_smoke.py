import os
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

os.environ.setdefault("DATABASE_URL", "sqlite:///./test_compliancepilot.db")
os.environ.setdefault("JWT_SECRET", "test-secret")

from app.main import app


@pytest.fixture
def client():
    with TestClient(app) as test_client:
        yield test_client


def _login(client: TestClient) -> str:
    response = client.post(
        "/api/v1/auth/login",
        json={"email": "founder@compliancepilot.ai", "password": "ChangeMe123!"},
    )
    assert response.status_code == 200
    return response.json()["access_token"]


def _headers(token: str) -> dict[str, str]:
    return {"Authorization": f"Bearer {token}"}


def _create_org_and_repo(client: TestClient, token: str) -> tuple[str, str]:
    org = client.post(
        "/api/v1/organizations",
        headers=_headers(token),
        json={"name": "Demo Org", "slug": f"demo-org-{token[:8]}"},
    )
    assert org.status_code == 201
    org_id = org.json()["id"]

    repo = client.post(
        "/api/v1/repositories",
        headers=_headers(token),
        json={
            "organization_id": org_id,
            "name": "demo-repo",
            "full_name": f"acme/demo-repo-{token[:8]}",
            "github_url": f"https://github.com/acme/demo-repo-{token[:8]}",
            "default_branch": "main",
            "visibility": "private",
        },
    )
    assert repo.status_code == 201
    repo_id = repo.json()["id"]
    return org_id, repo_id


def test_health_endpoint(client: TestClient):
    response = client.get("/health")
    assert response.status_code == 200
    payload = response.json()
    assert payload["status"] == "ok"
    assert payload["service"] == "CompliancePilot AI"


def test_login_with_seed_user(client: TestClient):
    token = _login(client)
    assert token


def test_github_auth_url_returns_url(client: TestClient):
    token = _login(client)
    org_id, _ = _create_org_and_repo(client, token)
    response = client.post(
        "/api/v1/integrations/github/auth-url",
        headers=_headers(token),
        json={"organization_id": org_id},
    )
    assert response.status_code == 200
    payload = response.json()
    assert payload["auth_url"].startswith("https://github.com/login/oauth/authorize")


def test_scan_ingest_local_path_and_pr_generation(client: TestClient, tmp_path: Path):
    token = _login(client)
    org_id, repo_id = _create_org_and_repo(client, token)

    repo_dir = tmp_path / "repo"
    repo_dir.mkdir()
    (repo_dir / "README.md").write_text("# demo\n", encoding="utf-8")
    (repo_dir / ".env").write_text("SECRET=1\n", encoding="utf-8")

    response = client.post(
        "/api/v1/scans/ingest",
        headers=_headers(token),
        json={
            "organization_id": org_id,
            "repository_id": repo_id,
            "source_path": str(repo_dir),
        },
    )
    assert response.status_code == 201
    payload = response.json()
    assert payload["cloned"] is False
    assert payload["source_path"]

    issues = client.get(
        "/api/v1/issues",
        headers=_headers(token),
    )
    assert issues.status_code == 200
    issue_list = issues.json()
    assert issue_list
    issue_id = issue_list[0]["id"]

    fix = client.post(
        "/api/v1/issues/fixes",
        headers=_headers(token),
        json={
            "repository_id": repo_id,
            "issue_id": issue_id,
            "title": "Remove committed secret",
            "patch": "diff --git a/.env b/.env\n--- a/.env\n+++ b/.env\n@@ -1 +0,0 @@\n-SECRET=1\n",
            "explanation": "Remove the committed secret and rotate credentials.",
        },
    )
    assert fix.status_code == 201
    fix_id = fix.json()["id"]

    pr = client.post(
        "/api/v1/pull-requests",
        headers=_headers(token),
        json={"issue_id": issue_id, "fix_id": fix_id},
    )
    assert pr.status_code == 201
    pr_payload = pr.json()
    assert pr_payload["branch_name"].startswith("compliancepilot/")
    assert pr_payload["artifact_path"]
