from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app import models
from app.deps import db_session, get_current_user, require_organization_access, require_repository_access, require_scan_access
from app.schemas.ingestion import IngestScanRequest, IngestScanResponse
from app.schemas.scans import AgentRunRead, ScanCreate, ScanRead
from app.services.id_factory import new_id
from app.services.ingestion_service import RepositoryIngestionService
from app.services.scan_service import ScanService

router = APIRouter(prefix="/scans", tags=["scans"])


@router.get("", response_model=list[ScanRead])
def list_scans(
    db: Session = Depends(db_session),
    current_user: models.User = Depends(get_current_user),
) -> list[ScanRead]:
    rows = (
        db.query(models.Scan)
        .join(models.Organization)
        .join(models.Membership)
        .filter(models.Membership.user_id == current_user.id)
        .order_by(models.Scan.created_at.desc())
        .all()
    )
    return [ScanRead.model_validate(row) for row in rows]


@router.post("", response_model=ScanRead, status_code=status.HTTP_201_CREATED)
def create_scan(
    payload: ScanCreate,
    background_tasks: BackgroundTasks,
    db: Session = Depends(db_session),
    current_user: models.User = Depends(get_current_user),
) -> ScanRead:
    require_organization_access(db, current_user, payload.organization_id)
    require_repository_access(db, current_user, payload.repository_id)
    scan = models.Scan(
        id=new_id("scan"),
        organization_id=payload.organization_id,
        repository_id=payload.repository_id,
        commit_sha=payload.commit_sha,
    )
    db.add(scan)
    db.commit()
    db.refresh(scan)
    ScanService(db).start_scan(scan)
    db.commit()
    db.refresh(scan)
    return ScanRead.model_validate(scan)


@router.post("/ingest", response_model=IngestScanResponse, status_code=status.HTTP_201_CREATED)
def ingest_scan(
    payload: IngestScanRequest,
    db: Session = Depends(db_session),
    current_user: models.User = Depends(get_current_user),
) -> IngestScanResponse:
    require_organization_access(db, current_user, payload.organization_id)
    require_repository_access(db, current_user, payload.repository_id)
    scan = models.Scan(
        id=new_id("scan"),
        organization_id=payload.organization_id,
        repository_id=payload.repository_id,
        commit_sha=payload.commit_sha,
    )
    db.add(scan)
    db.commit()
    db.refresh(scan)
    result = RepositoryIngestionService(db).ingest_from_repository(
        scan,
        source_path=payload.source_path,
        github_url=payload.github_url,
    )
    db.refresh(scan)
    return IngestScanResponse(scan_id=result["scan_id"], source_path=result["source_path"], cloned=result["cloned"])


@router.get("/{scan_id}", response_model=ScanRead)
def get_scan(scan_id: str, db: Session = Depends(db_session), current_user: models.User = Depends(get_current_user)) -> ScanRead:
    scan = require_scan_access(db, current_user, scan_id)
    return ScanRead.model_validate(scan)


@router.get("/{scan_id}/agents", response_model=list[AgentRunRead])
def list_agent_runs(
    scan_id: str,
    db: Session = Depends(db_session),
    current_user: models.User = Depends(get_current_user),
) -> list[AgentRunRead]:
    require_scan_access(db, current_user, scan_id)
    rows = db.query(models.AgentRun).filter(models.AgentRun.scan_id == scan_id).order_by(models.AgentRun.created_at.asc()).all()
    return [AgentRunRead.model_validate(row) for row in rows]
