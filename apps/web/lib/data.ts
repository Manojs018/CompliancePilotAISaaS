export const dashboardStats = [
  { label: "Risk score", value: 73, delta: "+9%" },
  { label: "Compliance score", value: 88, delta: "+5%" },
  { label: "Open issues", value: 11, delta: "-4" },
  { label: "Repos monitored", value: 27, delta: "+3" }
];

export const issues = [
  {
    id: "ISS-2001",
    title: "Committed `.env` file in a service template",
    severity: "critical",
    category: "Security",
    repo: "Northwind Labs/payments-api",
    agent: "Security Agent",
    status: "Open"
  },
  {
    id: "ISS-2002",
    title: "Missing vendor retention clause for telemetry export",
    severity: "high",
    category: "Compliance",
    repo: "Northwind Labs/web-portal",
    agent: "Compliance Agent",
    status: "Triaged"
  },
  {
    id: "ISS-2003",
    title: "GPL dependency pulled in by a build-time package",
    severity: "medium",
    category: "License",
    repo: "Northwind Labs/ops-cli",
    agent: "License Agent",
    status: "Open"
  }
];

export const repositories = [
  {
    name: "Northwind Labs/payments-api",
    branch: "main",
    score: 81,
    language: "TypeScript",
    scan: "3 minutes ago"
  },
  {
    name: "Northwind Labs/web-portal",
    branch: "release",
    score: 89,
    language: "Next.js",
    scan: "11 minutes ago"
  },
  {
    name: "Northwind Labs/ops-cli",
    branch: "main",
    score: 95,
    language: "Go",
    scan: "18 minutes ago"
  }
];
