"use client";

import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Badge, Card } from "./ui";
import { useSession } from "./session-provider";
import { fetchIssues, fetchRepositories, type Issue, type Repository } from "@/lib/api";

const severityTones: Record<string, "neutral" | "success" | "warning" | "danger" | "info"> = {
  critical: "danger",
  high: "warning",
  medium: "info",
  low: "success",
  info: "neutral"
};

function IssueCard({ issue, repository }: { issue: Issue; repository?: Repository }) {
  return (
    <Card>
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            <h3 className="text-lg font-semibold">{issue.title}</h3>
            <Badge tone={severityTones[issue.severity.toLowerCase()] ?? "neutral"}>{issue.severity}</Badge>
            <Badge tone="neutral">{issue.status}</Badge>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {issue.id} · {issue.category} · {issue.agent_name}
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {repository?.full_name ?? issue.repository_id}
          </p>
          <p className="text-sm leading-6 text-slate-700 dark:text-slate-300">{issue.description}</p>
          {issue.recommendation ? (
            <div className="rounded-2xl bg-black/5 p-4 text-sm dark:bg-white/5">
              <div className="font-medium">Recommended fix</div>
              <div className="mt-1 text-slate-500 dark:text-slate-400">{issue.recommendation}</div>
            </div>
          ) : null}
        </div>
        <div className="space-y-2 text-sm text-slate-500 dark:text-slate-400 md:text-right">
          <div>{issue.file_path ?? "Repository-level issue"}</div>
          <div>
            {issue.line_start && issue.line_end ? `Lines ${issue.line_start}-${issue.line_end}` : "No line range"}
          </div>
          {issue.cvss_score ? <div>CVSS {issue.cvss_score.toFixed(1)}</div> : null}
        </div>
      </div>
      {issue.code_snippet ? (
        <pre className="mt-4 overflow-x-auto rounded-2xl bg-black/5 p-4 text-xs leading-6 dark:bg-white/5">
          {issue.code_snippet}
        </pre>
      ) : null}
    </Card>
  );
}

export function IssuesExplorer() {
  const { token, hydrated } = useSession();
  const [severity, setSeverity] = useState("");
  const [category, setCategory] = useState("");
  const [repositoryId, setRepositoryId] = useState("");
  const [status, setStatus] = useState("");

  const repositoriesQuery = useQuery({
    queryKey: ["repositories", token],
    queryFn: () => fetchRepositories(token ?? ""),
    enabled: hydrated && !!token
  });

  const issuesQuery = useQuery({
    queryKey: ["issues", token, severity, category, repositoryId, status],
    queryFn: () =>
      fetchIssues(token ?? "", {
        severity: severity || undefined,
        category: category || undefined,
        repositoryId: repositoryId || undefined,
        status: status || undefined
      }),
    enabled: hydrated && !!token
  });

  useEffect(() => {
    if (!repositoryId && repositoriesQuery.data?.[0]?.id) {
      setRepositoryId(repositoriesQuery.data[0].id);
    }
  }, [repositoryId, repositoriesQuery.data]);

  const issues = issuesQuery.data ?? [];
  const repositories = repositoriesQuery.data ?? [];

  const repositoryLookup = useMemo(() => {
    return new Map(repositories.map((repository) => [repository.id, repository]));
  }, [repositories]);

  if (!hydrated || !token) {
    return (
      <Card>
        <h2 className="text-xl font-semibold">Issue Explorer</h2>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Sign in to explore live findings from the API.</p>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <Card>
        <div className="grid gap-3 md:grid-cols-4">
          <label className="space-y-2">
            <div className="text-xs uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">Severity</div>
            <select
              className="w-full rounded-2xl border border-border bg-transparent px-4 py-3 outline-none"
              value={severity}
              onChange={(event) => setSeverity(event.target.value)}
            >
              <option value="">All</option>
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </label>
          <label className="space-y-2">
            <div className="text-xs uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">Category</div>
            <input
              className="w-full rounded-2xl border border-border bg-transparent px-4 py-3 outline-none"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              placeholder="Security"
            />
          </label>
          <label className="space-y-2">
            <div className="text-xs uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">Repository</div>
            <select
              className="w-full rounded-2xl border border-border bg-transparent px-4 py-3 outline-none"
              value={repositoryId}
              onChange={(event) => setRepositoryId(event.target.value)}
            >
              {repositories.length === 0 ? <option value="">All</option> : null}
              {repositories.map((repository) => (
                <option key={repository.id} value={repository.id}>
                  {repository.full_name}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-2">
            <div className="text-xs uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">Status</div>
            <select
              className="w-full rounded-2xl border border-border bg-transparent px-4 py-3 outline-none"
              value={status}
              onChange={(event) => setStatus(event.target.value)}
            >
              <option value="">All</option>
              <option value="OPEN">Open</option>
              <option value="TRIAGED">Triaged</option>
              <option value="FIXED">Fixed</option>
              <option value="ACCEPTED_RISK">Accepted risk</option>
              <option value="CLOSED">Closed</option>
            </select>
          </label>
        </div>
      </Card>

      <div className="flex items-center justify-between px-1 text-sm text-slate-500 dark:text-slate-400">
        <div>{issuesQuery.isLoading ? "Loading issues..." : `${issues.length} issues found`}</div>
        <div>{repositories.length} repositories available</div>
      </div>

      <div className="grid gap-4">
        {issues.map((issue) => (
          <IssueCard key={issue.id} issue={issue} repository={repositoryLookup.get(issue.repository_id)} />
        ))}
        {!issuesQuery.isLoading && issues.length === 0 ? (
          <Card>
            <div className="text-sm text-slate-500 dark:text-slate-400">
              No findings match the current filters. Try clearing the category or repository selector.
            </div>
          </Card>
        ) : null}
      </div>
    </div>
  );
}
