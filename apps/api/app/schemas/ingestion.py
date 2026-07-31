from pydantic import BaseModel


class IngestScanRequest(BaseModel):
    organization_id: str
    repository_id: str
    source_path: str | None = None
    github_url: str | None = None
    commit_sha: str | None = None


class IngestScanResponse(BaseModel):
    scan_id: str
    source_path: str
    cloned: bool
