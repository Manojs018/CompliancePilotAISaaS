from sqlalchemy.orm import Session

from app import models
from app.services.id_factory import new_id


class ReportService:
    def __init__(self, db: Session):
        self.db = db

    def create_report(
        self,
        *,
        organization_id: str,
        scan_id: str,
        title: str,
        report_type: str,
        report_format: str,
        storage_url: str | None = None,
    ) -> models.Report:
        report = models.Report(
            id=new_id("report"),
            organization_id=organization_id,
            scan_id=scan_id,
            title=title,
            type=report_type,
            format=report_format,
            storage_url=storage_url,
        )
        self.db.add(report)
        self.db.flush()
        return report

