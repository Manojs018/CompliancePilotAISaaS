from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app import models
from app.deps import db_session, get_current_user
from app.schemas.agents import AgentStatusRead

router = APIRouter(prefix="/agents", tags=["agents"])


@router.get("/runs", response_model=list[AgentStatusRead])
def list_agent_runs(db: Session = Depends(db_session), current_user: models.User = Depends(get_current_user)) -> list[AgentStatusRead]:
    rows = db.query(models.AgentRun).order_by(models.AgentRun.created_at.desc()).all()
    return [AgentStatusRead.model_validate(row) for row in rows]
