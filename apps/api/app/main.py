from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app import models
from app.core.config import get_settings
from app.core.security import hash_password
from app.db.base import Base
from app.db.session import SessionLocal, engine
from app.routers import agents, auth, health, issues, integrations, notifications, organizations, overview, pull_requests, repositories, reports, scans
from app.services.id_factory import new_id


@asynccontextmanager
async def lifespan(app: FastAPI):
    ensure_database_ready()
    seed_demo_data()
    yield


def ensure_database_ready() -> None:
    Base.metadata.create_all(bind=engine)


def seed_demo_data() -> None:
    db = SessionLocal()
    try:
        if db.query(models.User).first():
            return
        user = models.User(
            id=new_id("user"),
            email="founder@compliancepilot.ai",
            name="Founder",
            password_hash=hash_password("ChangeMe123!"),
        )
        org = models.Organization(id=new_id("org"), name="CompliancePilot", slug="compliancepilot")
        membership = models.Membership(id=new_id("mem"), user=user, organization=org, role=models.Role.OWNER)
        repo = models.Repository(
            id=new_id("repo"),
            organization=org,
            name="payments-service",
            full_name="acme/payments-service",
            github_url="https://github.com/acme/payments-service",
            language="TypeScript",
            visibility="private",
        )
        scan = models.Scan(
            id=new_id("scan"),
            organization=org,
            repository=repo,
            status=models.ScanStatus.SUCCEEDED,
            risk_score=84,
            compliance_score=91,
            summary="Baseline scan seeded for product demo.",
        )
        db.add_all([user, org, membership, repo, scan])
        db.commit()
    finally:
        db.close()


def create_app() -> FastAPI:
    settings = get_settings()
    app = FastAPI(title=settings.app_name, version="0.1.0", lifespan=lifespan)
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    app.include_router(health.router)
    app.include_router(auth.router, prefix=settings.api_v1_prefix)
    app.include_router(organizations.router, prefix=settings.api_v1_prefix)
    app.include_router(repositories.router, prefix=settings.api_v1_prefix)
    app.include_router(scans.router, prefix=settings.api_v1_prefix)
    app.include_router(issues.router, prefix=settings.api_v1_prefix)
    app.include_router(reports.router, prefix=settings.api_v1_prefix)
    app.include_router(integrations.router, prefix=settings.api_v1_prefix)
    app.include_router(pull_requests.router, prefix=settings.api_v1_prefix)
    app.include_router(notifications.router, prefix=settings.api_v1_prefix)
    app.include_router(agents.router, prefix=settings.api_v1_prefix)
    app.include_router(overview.router, prefix=settings.api_v1_prefix)
    ensure_database_ready()
    seed_demo_data()
    return app


app = create_app()
