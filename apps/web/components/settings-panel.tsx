"use client";

import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button, Card, Badge } from "./ui";
import { useSession } from "./session-provider";
import {
  createOrganization,
  fetchCurrentUser,
  fetchOrganizationMembers,
  fetchOrganizations,
  type Organization,
  type OrganizationMember
} from "@/lib/api";
import { useRouter } from "next/navigation";
import { ThemeToggle } from "./theme-toggle";

export function SettingsPanel() {
  const router = useRouter();
  const { token, hydrated, clearSession } = useSession();
  const queryClient = useQueryClient();
  const [selectedOrganizationId, setSelectedOrganizationId] = useState("");
  const [organizationName, setOrganizationName] = useState("Northwind Labs");
  const [organizationSlug, setOrganizationSlug] = useState("northwind-labs");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const userQuery = useQuery({
    queryKey: ["me", token],
    queryFn: () => fetchCurrentUser(token ?? ""),
    enabled: hydrated && !!token
  });

  const organizationsQuery = useQuery({
    queryKey: ["organizations", token],
    queryFn: () => fetchOrganizations(token ?? ""),
    enabled: hydrated && !!token
  });

  useEffect(() => {
    if (!selectedOrganizationId && organizationsQuery.data?.[0]?.id) {
      setSelectedOrganizationId(organizationsQuery.data[0].id);
    }
  }, [organizationsQuery.data, selectedOrganizationId]);

  const membersQuery = useQuery({
    queryKey: ["members", token, selectedOrganizationId],
    queryFn: () => fetchOrganizationMembers(token ?? "", selectedOrganizationId),
    enabled: hydrated && !!token && !!selectedOrganizationId
  });

  const createOrganizationMutation = useMutation({
    mutationFn: () => {
      if (!token) {
        throw new Error("Sign in first.");
      }

      return createOrganization(token, {
        name: organizationName,
        slug: organizationSlug
      });
    },
    onSuccess: async (organization: Organization) => {
      setStatusMessage(`Created organization ${organization.name}.`);
      await queryClient.invalidateQueries({ queryKey: ["organizations", token] });
      setSelectedOrganizationId(organization.id);
    },
    onError: (error) => {
      setStatusMessage(error instanceof Error ? error.message : "Unable to create organization");
    }
  });

  const organizations = organizationsQuery.data ?? [];
  const members = membersQuery.data ?? [];

  if (!hydrated || !token) {
    return (
      <Card>
        <h2 className="text-xl font-semibold">Settings</h2>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Sign in to manage your workspace.</p>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <h3 className="text-lg font-semibold">Account</h3>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Your authenticated workspace user.</p>
          <div className="mt-4 space-y-1 text-sm">
            <div>{userQuery.data?.user.name ?? "Founder"}</div>
            <div className="text-slate-500 dark:text-slate-400">{userQuery.data?.user.email ?? "founder@compliancepilot.ai"}</div>
          </div>
          <Button
            className="mt-4"
            variant="secondary"
            onClick={() => {
              clearSession();
              router.push("/login");
              router.refresh();
            }}
          >
            Sign out
          </Button>
        </Card>
        <Card>
          <h3 className="text-lg font-semibold">Appearance</h3>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Switch between light and dark mode.
          </p>
          <div className="mt-4">
            <ThemeToggle />
          </div>
        </Card>
      </div>

      <Card className="space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h3 className="text-lg font-semibold">Organizations</h3>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              Create and inspect workspace organizations.
            </p>
          </div>
          <Badge tone="info">{organizations.length} total</Badge>
        </div>

        <form
          className="grid gap-4 md:grid-cols-[1fr_1fr_auto]"
          onSubmit={(event) => {
            event.preventDefault();
            setStatusMessage(null);
            createOrganizationMutation.mutate();
          }}
        >
          <label className="space-y-2">
            <div className="text-xs uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">Name</div>
            <input
              className="w-full rounded-2xl border border-border bg-transparent px-4 py-3 outline-none"
              value={organizationName}
              onChange={(event) => setOrganizationName(event.target.value)}
            />
          </label>
          <label className="space-y-2">
            <div className="text-xs uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">Slug</div>
            <input
              className="w-full rounded-2xl border border-border bg-transparent px-4 py-3 outline-none"
              value={organizationSlug}
              onChange={(event) => setOrganizationSlug(event.target.value)}
            />
          </label>
          <div className="flex items-end">
            <Button type="submit" disabled={createOrganizationMutation.isPending}>
              {createOrganizationMutation.isPending ? "Creating..." : "Create organization"}
            </Button>
          </div>
        </form>

        {statusMessage ? <div className="rounded-2xl bg-black/5 px-4 py-3 text-sm dark:bg-white/5">{statusMessage}</div> : null}

        <div className="grid gap-4 md:grid-cols-2">
          <label className="space-y-2">
            <div className="text-xs uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">Active organization</div>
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
          <div className="rounded-2xl bg-black/5 p-4 dark:bg-white/5">
            <div className="text-xs uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">Members</div>
            <div className="mt-2 text-sm font-medium">{members.length} in this org</div>
            <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">Workspace roles are pulled live from the API.</div>
          </div>
        </div>

        {members.length > 0 ? (
          <div className="grid gap-3 md:grid-cols-2">
            {members.map((member: OrganizationMember) => (
              <div key={member.id} className="rounded-2xl bg-black/5 p-4 text-sm dark:bg-white/5">
                <div className="font-medium">{member.role}</div>
                <div className="text-slate-500 dark:text-slate-400">User {member.user_id}</div>
              </div>
            ))}
          </div>
        ) : null}
      </Card>
    </div>
  );
}
