from pydantic import BaseModel

from app.schemas.common import ORMBase


class OrganizationCreate(BaseModel):
    name: str
    slug: str


class OrganizationRead(ORMBase):
    id: str
    name: str
    slug: str


class MembershipRead(ORMBase):
    id: str
    user_id: str
    organization_id: str
    role: str

