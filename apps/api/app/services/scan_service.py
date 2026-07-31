from __future__ import annotations

from datetime import datetime, timezone

from sqlalchemy.orm import Session

from app import models
from app.services.id_factory import new_id
from app.services.scan_engine import RepositoryScanEngine


class ScanService:
    def __init__(self, db: Session):
        self.db = db
        self.engine = RepositoryScanEngine()

    def start_scan(self, scan: models.Scan, repo_path: str | None = None) -> models.Scan:
        repository = scan.repository
        scan.status = models.ScanStatus.RUNNING
        scan.started_at = datetime.now(timezone.utc)
        self.db.flush()

        result = self.engine.analyze(repository, repo_path=repo_path)

        for agent in result.agent_runs:
            scan.agents.append(
                models.AgentRun(
                    id=new_id("agent"),
                    name=agent.name,
                    status=agent.status,
                    started_at=scan.started_at,
                    completed_at=datetime.now(timezone.utc),
                    output=agent.output,
                )
            )

        for issue_data in result.issues:
            scan.issues.append(
                models.Issue(
                    id=issue_data["id"],
                    repository_id=repository.id,
                    scan_id=scan.id,
                    category=issue_data["category"],
                    title=issue_data["title"],
                    description=issue_data["description"],
                    severity=issue_data["severity"],
                    status=issue_data["status"],
                    file_path=issue_data["file_path"],
                    line_start=issue_data["line_start"],
                    line_end=issue_data["line_end"],
                    code_snippet=issue_data["code_snippet"],
                    root_cause=issue_data["root_cause"],
                    recommendation=issue_data["recommendation"],
                    cvss_score=issue_data["cvss_score"],
                    agent_name=issue_data["agent_name"],
                    metadata_json=issue_data["metadata_json"],
                )
            )

        scan.risk_score = result.risk_score
        scan.compliance_score = result.compliance_score
        scan.summary = result.summary
        scan.status = models.ScanStatus.SUCCEEDED
        scan.completed_at = datetime.now(timezone.utc)
        repository.last_scan_at = scan.completed_at
        self.db.add(scan)
        self.db.flush()
        return scan

