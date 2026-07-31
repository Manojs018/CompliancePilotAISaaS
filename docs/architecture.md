# CompliancePilot AI Architecture

## 1. Product Vision

CompliancePilot AI is an enterprise SaaS product that helps engineering and security teams understand repository risk quickly and continuously. It combines automated code analysis, policy checks, license review, performance analysis, and AI-assisted remediation with a polished dashboard and reporting workflow.

## 2. Core User Flows

1. User signs in with email/password, GitHub OAuth, or Google OAuth.
2. User connects a GitHub organization or repository.
3. A scan is queued and the repository is cloned or fetched.
4. Specialized agents analyze the repository in parallel.
5. The manager agent consolidates findings into a normalized issue model.
6. The dashboard shows scores, trends, and detailed issues.
7. The user can export reports or trigger a fix workflow.
8. Optional PR generation creates patches and a pull request back to GitHub.

## 3. System Architecture

### Frontend

- Next.js 15 with React 19 and TypeScript
- TailwindCSS and shadcn/ui for a premium SaaS interface
- Framer Motion for transitions and micro-interactions
- React Query for server state
- React Hook Form and Zod for forms and validation

### Backend

- FastAPI on Python 3.12
- REST APIs with OpenAPI documentation
- Background job processing for scans and agent runs
- Rate limiting, auth middleware, validation, and audit logging

### Data

- PostgreSQL as the source of truth
- Prisma ORM for schema generation and typed access
- Redis for caching, job coordination, and transient workflow state

### Storage

- Supabase Storage for generated artifacts such as reports, patch bundles, and exports

### Integrations

- GitHub OAuth and GitHub repository access
- OpenAI Codex for multi-agent orchestration and code reasoning
- Email, Slack, Discord, and webhook notifications

### Deployment

- Docker and Docker Compose for local and environment parity
- Vercel for the frontend
- Railway or Render for the backend

## 4. Multi-Agent Design

The system uses a manager-plus-specialists model:

- Manager Agent
  - Breaks a scan into work items
  - Tracks agent progress
  - Merges results
  - Produces the final executive summary
- Repository Analyzer Agent
  - Detects framework, project structure, and architecture
- Security Agent
  - Finds vulnerabilities and assigns severity / CVSS
- Compliance Agent
  - Checks controls against OWASP, SOC2, ISO27001, GDPR, DPDP, PCI-DSS, HIPAA, and internal policies
- License Agent
  - Resolves dependency licenses and conflicts
- Performance Agent
  - Flags hotspots, bundle issues, and waste
- Documentation Agent
  - Generates reports and policy docs
- Fix Agent
  - Produces patches and PR-ready changes
- Testing Agent
  - Adds or proposes tests for fixes
- DevOps Agent
  - Produces deployment and infrastructure artifacts

## 5. Backend Domain Model

Primary entities:

- Users
- Organizations
- Repositories
- Scans
- Issues
- Fixes
- Reports
- Notifications
- Agents
- Sessions
- Audit logs

Key relationships:

- Users belong to organizations through memberships
- Organizations own repositories and scans
- Scans produce issues, reports, and optional fixes
- Issues can be assigned to one or more agents
- Fixes can map to issues and generated patches
- Notifications reference scan or issue events

## 6. API Surface

The API should be organized around:

- Authentication and sessions
- Organizations and memberships
- Repository connection and management
- Scan orchestration and progress
- Issue filtering and detail views
- Reports and export artifacts
- Agent execution metadata
- Notifications and delivery preferences
- Audit logs and administrative controls

## 7. Security Baseline

The platform should enforce:

- JWT authentication with refresh strategy
- Role-based access control
- Strict input validation
- CORS configuration by environment
- CSRF protection where cookies are used
- Secret management through environment variables
- Audit logs for sensitive actions
- Dependency and license scrutiny for shipped code

## 8. Performance Baseline

Required techniques:

- Server-side rendering for dashboard entry points
- Background jobs for scans and report generation
- Redis caching for hot lookups
- Lazy loading and route-level code splitting
- Virtualized tables for large issue lists
- Image optimization and asset compression

## 9. Delivery Phases

### Phase 1

Architecture and project plan

### Phase 2

Folder structure and repo scaffolding

### Phase 3

Database schema and Prisma models

### Phase 4

FastAPI backend foundation and core APIs

### Phase 5

Next.js frontend shell and design system

### Phase 6

AI agent orchestration and scan workflows

### Phase 7

GitHub, notifications, storage, and exports

### Phase 8

Testing, quality gates, and security hardening

### Phase 9

Docker, CI/CD, and deployment workflows

### Phase 10

Developer documentation and handoff assets

## 10. Phase 1 Review

### Strengths

- Clear product scope and multi-agent boundaries
- Sensible separation between UI, API, jobs, and storage
- Good alignment between user workflows and service responsibilities

### Weaknesses To Solve Later

- Exact agent execution runtime and queue semantics still need to be chosen
- The Prisma and FastAPI integration pattern needs to be defined carefully
- Notification delivery and PR automation require provider-specific decisions
- Some compliance frameworks may need tenant-specific configuration

## 11. Recommended Build Order

1. Lock the monorepo structure
2. Define the domain schema
3. Build auth and organization management
4. Build repository ingestion and scan orchestration
5. Implement analysis agents
6. Build the dashboard and issue explorer
7. Add reporting, notifications, and PR creation
8. Harden security, test coverage, and deployment

