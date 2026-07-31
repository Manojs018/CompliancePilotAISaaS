from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app import models
from app.core.config import get_settings
from app.deps import db_session, get_current_user, require_organization_access, require_repository_access
from app.schemas.github import GitHubAuthUrlResponse, GitHubCallbackRequest, GitHubSyncRequest, GitHubSyncResponse
from app.services.crypto import decrypt_string
from app.services.github_service import GitHubService

router = APIRouter(prefix="/integrations/github", tags=["github-integrations"])


@router.post("/auth-url", response_model=GitHubAuthUrlResponse)
def github_auth_url(
    payload: GitHubSyncRequest,
    db: Session = Depends(db_session),
    current_user: models.User = Depends(get_current_user),
) -> GitHubAuthUrlResponse:
    require_organization_access(db, current_user, payload.organization_id)
    service = GitHubService(db, get_settings())
    state = service.build_state(current_user.id, payload.organization_id)
    return GitHubAuthUrlResponse(auth_url=service.build_authorize_url(state), state=state)


@router.post("/callback", response_model=GitHubSyncResponse)
def github_callback(
    payload: GitHubCallbackRequest,
    db: Session = Depends(db_session),
) -> GitHubSyncResponse:
    service = GitHubService(db, get_settings())
    try:
        result = service.callback_and_sync(payload.code, payload.state)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)) from exc
    return GitHubSyncResponse(repositories_synced=result.repositories_synced, account_login=result.account_login, installation_id=result.installation_id)


@router.post("/sync", response_model=GitHubSyncResponse)
def sync_github_account(
    payload: GitHubSyncRequest,
    db: Session = Depends(db_session),
    current_user: models.User = Depends(get_current_user),
) -> GitHubSyncResponse:
    require_organization_access(db, current_user, payload.organization_id)
    account = (
        db.query(models.GitHubAccount)
        .filter(models.GitHubAccount.organization_id == payload.organization_id, models.GitHubAccount.user_id == current_user.id)
        .first()
    )
    if account is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="GitHub account not linked")
    token = decrypt_string(account.access_token_ciphertext, get_settings().token_encryption_key)
    result = GitHubService(db, get_settings()).sync_user_repositories(current_user.id, payload.organization_id, token)
    return GitHubSyncResponse(repositories_synced=result.repositories_synced, account_login=result.account_login, installation_id=result.installation_id)


@router.post("/repositories/{repository_id}/sync", response_model=GitHubSyncResponse)
def sync_repository(
    repository_id: str,
    db: Session = Depends(db_session),
    current_user: models.User = Depends(get_current_user),
) -> GitHubSyncResponse:
    repository = require_repository_access(db, current_user, repository_id)
    service = GitHubService(db, get_settings())
    try:
        updated = service.sync_repository(repository)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)) from exc
    return GitHubSyncResponse(repositories_synced=1, account_login=updated.full_name, installation_id=updated.id)
