from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path

from app import models
from app.services.id_factory import new_id


@dataclass
class AgentOutput:
    name: str
    status: str
    output: dict


@dataclass
class ScanResult:
    risk_score: int
    compliance_score: int
    summary: str
    issues: list[dict]
    agent_runs: list[AgentOutput]


class RepositoryScanEngine:
    def analyze(self, repository: models.Repository, repo_path: str | None = None) -> ScanResult:
        files = self._collect_files(repo_path) if repo_path else []
        findings: list[dict] = []
        agent_runs: list[AgentOutput] = []

        agent_runs.append(
            AgentOutput(
                name="Repository Analyzer",
                status="SUCCEEDED",
                output={
                    "framework": self._detect_framework(files),
                    "language": repository.language or self._infer_language(files),
                    "file_count": len(files),
                },
            )
        )

        findings.extend(self._security_findings(files))
        agent_runs.append(
            AgentOutput(
                name="Security Agent",
                status="SUCCEEDED",
                output={"finding_count": len([f for f in findings if f["category"] == "Security"])},
            )
        )

        findings.extend(self._compliance_findings(files, repository))
        agent_runs.append(
            AgentOutput(
                name="Compliance Agent",
                status="SUCCEEDED",
                output={"finding_count": len([f for f in findings if f["category"] == "Compliance"])},
            )
        )

        findings.extend(self._license_findings(files))
        agent_runs.append(
            AgentOutput(
                name="License Agent",
                status="SUCCEEDED",
                output={"finding_count": len([f for f in findings if f["category"] == "License"])},
            )
        )

        findings.extend(self._performance_findings(files))
        agent_runs.append(
            AgentOutput(
                name="Performance Agent",
                status="SUCCEEDED",
                output={"finding_count": len([f for f in findings if f["category"] == "Performance"])},
            )
        )

        risk_score = max(0, 100 - len(findings) * 8)
        compliance_score = max(0, 100 - len([f for f in findings if f["category"] == "Compliance"]) * 12)
        summary = self._summary(repository, findings)

        return ScanResult(
            risk_score=risk_score,
            compliance_score=compliance_score,
            summary=summary,
            issues=findings,
            agent_runs=agent_runs,
        )

    def _collect_files(self, repo_path: str) -> list[Path]:
        root = Path(repo_path)
        if not root.exists():
            return []
        return [p for p in root.rglob("*") if p.is_file() and ".git" not in p.parts]

    def _infer_language(self, files: list[Path]) -> str:
        extensions = {p.suffix.lower() for p in files}
        if ".ts" in extensions or ".tsx" in extensions:
            return "TypeScript"
        if ".py" in extensions:
            return "Python"
        if ".go" in extensions:
            return "Go"
        if ".java" in extensions:
            return "Java"
        return "Unknown"

    def _detect_framework(self, files: list[Path]) -> str:
        names = {p.name.lower() for p in files}
        if "next.config.js" in names or "next.config.mjs" in names:
            return "Next.js"
        if "package.json" in names:
            return "Node.js"
        if "pyproject.toml" in names or "requirements.txt" in names:
            return "Python"
        return "Unknown"

    def _security_findings(self, files: list[Path]) -> list[dict]:
        findings: list[dict] = []
        for file in files:
            if file.name in {".env", ".env.local"}:
                findings.append(self._finding(
                    category="Security",
                    severity=models.IssueSeverity.CRITICAL.value,
                    title="Potential secret file committed",
                    description=f"Sensitive environment file detected at {file.as_posix()}.",
                    file_path=file.as_posix(),
                    recommendation="Remove the file from version control and rotate exposed credentials.",
                    agent_name="Security Agent",
                ))
        return findings

    def _compliance_findings(self, files: list[Path], repository: models.Repository) -> list[dict]:
        findings: list[dict] = []
        if repository.visibility != "public":
            return findings
        if not any(p.name.lower() in {"privacy policy", "privacy.md", "privacy-policy.md"} for p in files):
            findings.append(self._finding(
                category="Compliance",
                severity=models.IssueSeverity.MEDIUM.value,
                title="Public repository missing privacy policy reference",
                description="A public-facing repository should include a clear privacy policy or data handling statement.",
                recommendation="Add a privacy policy document and reference it in the repository README.",
                agent_name="Compliance Agent",
            ))
        return findings

    def _license_findings(self, files: list[Path]) -> list[dict]:
        if not any(p.name in {"package-lock.json", "pnpm-lock.yaml", "poetry.lock", "requirements.txt"} for p in files):
            return []
        return [self._finding(
            category="License",
            severity=models.IssueSeverity.LOW.value,
            title="Dependency license review required",
            description="No lockfile or dependency manifest was available for full transitive license analysis.",
            recommendation="Ensure the dependency manifest and lockfile are scanned on every release.",
            agent_name="License Agent",
        )]

    def _performance_findings(self, files: list[Path]) -> list[dict]:
        findings: list[dict] = []
        if len(files) > 500:
            findings.append(self._finding(
                category="Performance",
                severity=models.IssueSeverity.MEDIUM.value,
                title="Large repository surface area",
                description=f"{len(files)} files were found, which may require caching and incremental analysis.",
                recommendation="Use incremental scans and cache dependency and AST analysis.",
                agent_name="Performance Agent",
            ))
        return findings

    def _summary(self, repository: models.Repository, findings: list[dict]) -> str:
        critical = len([f for f in findings if f["severity"] == models.IssueSeverity.CRITICAL.value])
        high = len([f for f in findings if f["severity"] == models.IssueSeverity.HIGH.value])
        return (
            f"Scan completed for {repository.full_name}. "
            f"{len(findings)} issues identified, including {critical} critical and {high} high severity findings."
        )

    def _finding(
        self,
        *,
        category: str,
        severity: str,
        title: str,
        description: str,
        recommendation: str,
        agent_name: str,
        file_path: str | None = None,
    ) -> dict:
        return {
            "id": new_id("issue"),
            "category": category,
            "title": title,
            "description": description,
            "severity": severity,
            "status": models.IssueStatus.OPEN.value,
            "file_path": file_path,
            "line_start": None,
            "line_end": None,
            "code_snippet": None,
            "root_cause": description,
            "recommendation": recommendation,
            "cvss_score": 9.8 if severity == models.IssueSeverity.CRITICAL.value else 7.1 if severity == models.IssueSeverity.HIGH.value else 4.2,
            "agent_name": agent_name,
            "metadata_json": {},
        }

