from __future__ import annotations

import re
import shutil
import subprocess
from pathlib import Path

from sqlalchemy.orm import Session

from app import models
from app.core.config import get_settings
from app.services.scan_service import ScanService


class RepositoryIngestionService:
    def __init__(self, db: Session):
        self.db = db
        self.settings = get_settings()

    def ingest_from_repository(self, scan: models.Scan, source_path: str | None = None, github_url: str | None = None):
        if source_path:
            normalized = Path(source_path).expanduser().resolve()
            if not normalized.exists():
                raise FileNotFoundError(f"Repository path not found: {normalized}")
            ScanService(self.db).start_scan(scan, repo_path=str(normalized))
            self.db.commit()
            return {"scan_id": scan.id, "source_path": str(normalized), "cloned": False}

        if github_url:
            repo_path = self.clone_repository(github_url)
            ScanService(self.db).start_scan(scan, repo_path=repo_path)
            self.db.commit()
            return {"scan_id": scan.id, "source_path": repo_path, "cloned": True}

        raise ValueError("Either source_path or github_url must be provided")

    def clone_repository(self, github_url: str) -> str:
        clone_root = Path(self.settings.artifact_root) / "clones"
        clone_root.mkdir(parents=True, exist_ok=True)
        repo_dir = clone_root / re.sub(r"[^A-Za-z0-9_.-]+", "_", github_url)
        if repo_dir.exists():
            shutil.rmtree(repo_dir)
        subprocess.run(
            ["git", "clone", "--depth", "1", github_url, str(repo_dir)],
            check=True,
            capture_output=True,
            text=True,
        )
        return str(repo_dir)
