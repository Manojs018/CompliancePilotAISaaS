# Architecture Diagrams

## System Architecture

```mermaid
flowchart LR
  User[User] --> Web[Next.js Web App]
  Web --> API[FastAPI API]
  API --> DB[(PostgreSQL)]
  API --> Cache[(Redis)]
  API --> Storage[Supabase Storage]
  API --> GitHub[GitHub API]
  API --> OpenAI[OpenAI Codex]
  API --> Jobs[Agent Workers]
  Jobs --> DB
  Jobs --> Storage
```

## ER Diagram

```mermaid
erDiagram
  USER ||--o{ MEMBERSHIP : has
  ORGANIZATION ||--o{ MEMBERSHIP : includes
  ORGANIZATION ||--o{ REPOSITORY : owns
  ORGANIZATION ||--o{ SCAN : runs
  REPOSITORY ||--o{ SCAN : scanned
  SCAN ||--o{ ISSUE : produces
  SCAN ||--o{ REPORT : generates
  SCAN ||--o{ AGENT_RUN : executes
  REPOSITORY ||--o{ FIX : receives
  ISSUE ||--o{ FIX : remediates
  USER ||--o{ SESSION : authenticates
  USER ||--o{ AUDIT_LOG : creates
  ORGANIZATION ||--o{ NOTIFICATION : configures
```

## Scan Sequence

```mermaid
sequenceDiagram
  participant U as User
  participant W as Web App
  participant A as API
  participant S as Scan Engine
  participant C as Codex Agents
  participant D as Database

  U->>W: Connect repository
  W->>A: POST /scans
  A->>D: Create scan record
  A->>S: Start scan execution
  S->>C: Analyze repo with specialist agents
  C->>S: Return findings
  S->>D: Persist issues, scores, agent runs
  A->>W: Return scan summary
  W->>U: Show dashboard and issues
```
