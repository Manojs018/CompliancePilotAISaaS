from pydantic import BaseModel


class OverviewMetric(BaseModel):
    label: str
    value: int
    delta: str


class OverviewResponse(BaseModel):
    risk_score: int
    compliance_score: int
    open_issues: int
    repositories: int
    metrics: list[OverviewMetric]

