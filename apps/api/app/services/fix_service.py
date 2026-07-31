from sqlalchemy.orm import Session

from app import models
from app.services.id_factory import new_id


class FixService:
    def __init__(self, db: Session):
        self.db = db

    def create_fix(
        self,
        *,
        repository_id: str,
        title: str,
        patch: str,
        explanation: str,
        issue_id: str | None = None,
    ) -> models.Fix:
        fix = models.Fix(
            id=new_id("fix"),
            repository_id=repository_id,
            issue_id=issue_id,
            title=title,
            patch=patch,
            explanation=explanation,
        )
        self.db.add(fix)
        self.db.flush()
        return fix

