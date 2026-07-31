const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://127.0.0.1:8000/api/v1";

export type OverviewMetric = {
  label: string;
  value: number;
  delta: string;
};

export type OverviewResponse = {
  risk_score: number;
  compliance_score: number;
  open_issues: number;
  repositories: number;
  metrics: OverviewMetric[];
};

export type AuthTokenResponse = {
  access_token: string;
  refresh_token: string;
  token_type: string;
};

export type SessionUser = {
  id: string;
  email: string;
  name: string | null;
  avatar_url: string | null;
};

export type SessionUserResponse = {
  user: SessionUser;
};

export type Organization = {
  id: string;
  name: string;
  slug: string;
};

export type OrganizationMember = {
  id: string;
  user_id: string;
  organization_id: string;
  role: string;
};

export type Repository = {
  id: string;
  organization_id: string;
  name: string;
  full_name: string;
  github_url: string;
  default_branch: string;
  language: string | null;
  visibility: string;
  last_scan_at: string | null;
};

export type RepositoryConnectRequest = {
  github_url: string;
  organization_id: string;
  github_installation_id?: string | null;
};

export type Issue = {
  id: string;
  scan_id: string;
  repository_id: string;
  category: string;
  title: string;
  description: string;
  severity: string;
  status: string;
  file_path: string | null;
  line_start: number | null;
  line_end: number | null;
  code_snippet: string | null;
  root_cause: string | null;
  recommendation: string | null;
  cvss_score: number | null;
  agent_name: string;
  metadata_json: Record<string, unknown> | null;
  created_at: string;
};

export type Scan = {
  id: string;
  organization_id: string;
  repository_id: string;
  status: string;
  risk_score: number;
  compliance_score: number;
  started_at: string | null;
  completed_at: string | null;
  summary: string | null;
  commit_sha: string | null;
};

export type Report = {
  id: string;
  organization_id: string;
  scan_id: string;
  type: string;
  format: string;
  title: string;
  storage_url: string | null;
  created_at: string;
};

export type OrganizationCreateRequest = {
  name: string;
  slug: string;
};

export type ReportCreateRequest = {
  organization_id: string;
  scan_id: string;
  type: string;
  format: string;
  title: string;
  storage_url?: string | null;
};

async function apiFetch<T>(path: string, init: RequestInit = {}, token?: string): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");

  if (init.body && !headers.has("Content-Type") && !(init.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers,
    cache: "no-store"
  });

  if (!response.ok) {
    let message = `${response.status} ${response.statusText}`;

    try {
      const error = await response.json();
      if (typeof error?.detail === "string") {
        message = error.detail;
      } else if (Array.isArray(error?.detail)) {
        message = error.detail.map((entry: { msg?: string }) => entry.msg).filter(Boolean).join(", ") || message;
      }
    } catch {
      // Keep the HTTP status text if the response body is not JSON.
    }

    throw new Error(message);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

export async function fetchOverview(token: string): Promise<OverviewResponse> {
  return apiFetch<OverviewResponse>("/overview", {}, token);
}

export async function loginWithEmail(email: string, password: string): Promise<AuthTokenResponse> {
  return apiFetch<AuthTokenResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password })
  });
}

export async function fetchCurrentUser(token: string): Promise<SessionUserResponse> {
  return apiFetch<SessionUserResponse>("/auth/me", {}, token);
}

export async function fetchOrganizations(token: string): Promise<Organization[]> {
  return apiFetch<Organization[]>("/organizations", {}, token);
}

export async function createOrganization(token: string, payload: OrganizationCreateRequest): Promise<Organization> {
  return apiFetch<Organization>(
    "/organizations",
    {
      method: "POST",
      body: JSON.stringify(payload)
    },
    token
  );
}

export async function fetchOrganizationMembers(token: string, organizationId: string): Promise<OrganizationMember[]> {
  return apiFetch<OrganizationMember[]>(`/organizations/${organizationId}/members`, {}, token);
}

export async function fetchRepositories(token: string): Promise<Repository[]> {
  return apiFetch<Repository[]>("/repositories", {}, token);
}

export async function connectRepository(token: string, payload: RepositoryConnectRequest): Promise<Repository> {
  return apiFetch<Repository>(
    "/repositories/connect",
    {
      method: "POST",
      body: JSON.stringify(payload)
    },
    token
  );
}

export async function fetchIssues(
  token: string,
  params: { severity?: string; category?: string; repositoryId?: string; status?: string } = {}
): Promise<Issue[]> {
  const query = new URLSearchParams();

  if (params.severity) {
    query.set("severity", params.severity);
  }
  if (params.category) {
    query.set("category", params.category);
  }
  if (params.repositoryId) {
    query.set("repository_id", params.repositoryId);
  }
  if (params.status) {
    query.set("status", params.status);
  }

  const suffix = query.toString() ? `?${query.toString()}` : "";
  return apiFetch<Issue[]>(`/issues${suffix}`, {}, token);
}

export async function fetchScans(token: string): Promise<Scan[]> {
  return apiFetch<Scan[]>("/scans", {}, token);
}

export async function fetchReports(token: string): Promise<Report[]> {
  return apiFetch<Report[]>("/reports", {}, token);
}

export async function createReport(token: string, payload: ReportCreateRequest): Promise<Report> {
  return apiFetch<Report>(
    "/reports",
    {
      method: "POST",
      body: JSON.stringify(payload)
    },
    token
  );
}
