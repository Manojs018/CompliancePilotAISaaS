from pathlib import Path
from uuid import uuid4

import pytest

from app.db.base import Base
from app.db.session import engine
from app.main import seed_demo_data

TMP_ROOT = Path(__file__).resolve().parent / ".tmp"
TMP_ROOT.mkdir(parents=True, exist_ok=True)


@pytest.fixture(autouse=True)
def reset_database():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    seed_demo_data()
    yield


@pytest.fixture
def tmp_path() -> Path:
    path = TMP_ROOT / f"pytest-{uuid4().hex}"
    path.mkdir(parents=True, exist_ok=False)
    return path
