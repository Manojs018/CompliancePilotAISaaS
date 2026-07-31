"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Badge, Card, Button } from "./ui";
import { useSession } from "./session-provider";
import {
  connectRepository,
  fetchOrganizations,
  fetchRepositories,
  type Organization,
  type Repository
} from "@/lib/api";

function formatScanTime(value: string | null) {
  if (!value) {
    return "Not scanned yet";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return `Last scan ${date.toLocaleString()}`;
}

function RepositoryCard({ repository }: { repository: Repository }) {
  return (
    <Card>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold">{repository.full_name}</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {repository.language ?? "Unknown language"} · branch {repository.default_branch}
          </p>
        </div>
        <Badge tone={repository.visibility === "private" ? "warning" : "success"}>
          {repository.visibility}
        </Badge>
      </div>
      <div className="mt-4 break-all rounded-2xl bg-black/5 px-4 py-3 text-xs text-slate-500 dark:bg-white/5 dark:text-slate-400">
        {repository.github_url}
      </div>
      <div className="mt-4 text-sm text-slate-500 dark:text-slate-400">{formatScanTime(repository.last_scan_at)}</div>
    </Card>
  );
}

function ConnectPrompt() {
  return (
    <Card className="space-y-4">
      <div>
        <h2 className="text-xl font-semibold">Connect repositories</h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Sign in first so the workspace can attach a GitHub repository to your organization.
        </p>
      </div>
      <div className="rounded-2xl bg-black/5 p-4 text-sm dark:bg-white/5">
        Demo account: <span className="font-medium">founder@compliancepilot.ai</span> / <span className="font-medium">ChangeMe123!</span>
      </div>
      <Link
        href="/login"
        className="inline-flex items-center justify-center rounded-xl bg-[rgb(var(--primary))] px-4 py-2 text-sm font-medium text-white shadow-glow transition hover:opacity-90"
      >
        Go to sign in
      </Link>
    </Card>
  );
}

export function RepositoriesPanel() {
  const { token, hydrated } = useSession();
  const queryClient = useQueryClient();
  const [selectedOrganizationId, setSelectedOrganizationId] = useState("");
  const [githubUrl, setGithubUrl] = useState("https://github.com/northwind-labs/payments-api");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const organizationsQuery = useQuery({
    queryKey: ["organizations", token],
    queryFn: () => fetchOrganizations(token ?? ""),
    enabled: hydrated && !!token
  });

  const repositoriesQuery = useQuery({
    queryKey: ["repositories", token],
    queryFn: () => fetchRepositories(token ?? ""),
    enabled: hydrated && !!token
  });

  useEffect(() => {
    if (!selectedOrganizationId && organizationsQuery.data?.[0]?.id) {
      setSelectedOrganizationId(organizationsQuery.data[0].id);
    }
  }, [organizationsQuery.data, selectedOrganizationId]);

  const connectMutation = useMutation({
    mutationFn: async () => {
      if (!token) {
        throw new Error("Sign in before connecting a repository.");
      }

      if (!selectedOrganizationId) {
        throw new Error("Choose an organization first.");
      }

      return connectRepository(token, {
        github_url: githubUrl,
        organization_id: selectedOrganizationId
      });
    },
    onSuccess: async (repository) => {
      setStatusMessage(`Connected ${repository.full_name}. Refreshing repository list...`);
      await queryClient.invalidateQueries({ queryKey: ["repositories", token] });
      setGithubUrl(repository.github_url);
    },
    onError: (error) => {
      setStatusMessage(error instanceof Error ? error.message : "Unable to connect repository");
    }
  });

  if (!hydrated) {
    return <Card>Loading session...</Card>;
  }

  if (!token) {
    return <ConnectPrompt />;
  }

  const organizations = organizationsQuery.data ?? [];
  const repositories = repositoriesQuery.data ?? [];

  return (
    <div className="space-y-6">
      <Card id="connect" className="space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold">Connect a repository</h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Point CompliancePilot at a GitHub repo and we will register it in the active organization.
            </p>
          </div>
          <Badge tone="info">Authenticated</Badge>
        </div>

        <form
          className="grid gap-4 md:grid-cols-[1.2fr_1fr_auto]"
          onSubmit={(event) => {
            event.preventDefault();
            setStatusMessage(null);
            connectMutation.mutate();
          }}
        >
          <label className="space-y-2">
            <span className="text-xs uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">GitHub URL</span>
            <input
              className="w-full rounded-2xl border border-border bg-transparent px-4 py-3 outline-none"
              value={githubUrl}
              onChange={(event) => setGithubUrl(event.target.value)}
              placeholder="https://github.com/org/repo"
            />
          </label>
          <label className="space-y-2">
            <span className="text-xs uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">Organization</span>
            <select
              className="w-full rounded-2xl border border-border bg-transparent px-4 py-3 outline-none"
              value={selectedOrganizationId}
              onChange={(event) => setSelectedOrganizationId(event.target.value)}
            >
              {organizations.length === 0 ? <option value="">No organizations available</option> : null}
              {organizations.map((organization: Organization) => (
                <option key={organization.id} value={organization.id}>
                  {organization.name}
                </option>
              ))}
            </select>
          </label>
          <div className="flex items-end">
            <Button className="w-full md:w-auto" type="submit" disabled={connectMutation.isPending}>
              {connectMutation.isPending ? "Connecting..." : "Connect repo"}
            </Button>
          </div>
        </form>

        {statusMessage ? (
          <div className="rounded-2xl bg-black/5 px-4 py-3 text-sm dark:bg-white/5">{statusMessage}</div>
        ) : null}

        {organizationsQuery.isLoading ? <div className="text-sm text-slate-500 dark:text-slate-400">Loading organizations...</div> : null}
        {organizationsQuery.isError ? (
          <div className="text-sm text-rose-600 dark:text-rose-300">
            Unable to load organizations. Make sure the demo account is signed in.
          </div>
        ) : null}
      </Card>

      <div className="grid gap-4 xl:grid-cols-3">
        {repositories.map((repository) => (
          <RepositoryCard key={repository.id} repository={repository} />
        ))}
        {repositories.length === 0 ? (
          <Card className="xl:col-span-3">
            <div className="text-sm text-slate-500 dark:text-slate-400">No repositories connected yet.</div>
          </Card>
        ) : null}
      </div>
    </div>
  );
}
