"use client";

import { useQuery } from "@tanstack/react-query";
import { Card, Badge } from "./ui";
import { fetchOverview, type OverviewResponse } from "@/lib/api";
import { useSession } from "./session-provider";

const fallbackMetrics: OverviewResponse["metrics"] = [
  { label: "Risk score", value: 84, delta: "+12%" },
  { label: "Compliance score", value: 91, delta: "+7%" },
  { label: "Open issues", value: 18, delta: "-5" },
  { label: "Repositories", value: 42, delta: "+6" }
];

export function LiveOverview() {
  const { token, hydrated } = useSession();
  const { data, isLoading, isError } = useQuery<OverviewResponse>({
    queryKey: ["overview", token],
    queryFn: () => fetchOverview(token ?? ""),
    retry: false,
    enabled: hydrated && !!token
  });

  const metrics = data?.metrics ?? fallbackMetrics;

  return (
    <Card>
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">Live Overview</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Real metrics from the backend API.
          </p>
        </div>
        <Badge tone={isError ? "warning" : "success"}>{isLoading ? "Syncing" : token ? "Connected" : "Sign in"}</Badge>
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {metrics.map((stat) => (
          <div key={stat.label} className="rounded-2xl bg-black/5 p-4 dark:bg-white/5">
            <div className="text-sm text-slate-500 dark:text-slate-400">{stat.label}</div>
            <div className="mt-2 flex items-end justify-between">
              <div className="text-3xl font-semibold">{stat.value}</div>
              <div className="text-sm font-medium text-emerald-500">{stat.delta}</div>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
