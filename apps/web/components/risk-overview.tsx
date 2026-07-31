import { Card, Badge } from "./ui";
import { dashboardStats } from "@/lib/data";

export function RiskOverview() {
  return (
    <Card>
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">Risk Overview</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Real-time score aggregation from all active agents.
          </p>
        </div>
        <Badge tone="warning">Attention needed</Badge>
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {dashboardStats.map((stat) => (
          <div key={stat.label} className="rounded-2xl bg-black/5 p-4 dark:bg-white/5">
            <div className="text-sm text-slate-500 dark:text-slate-400">{stat.label}</div>
            <div className="mt-2 flex items-end justify-between">
              <div className="text-3xl font-semibold">{stat.value}</div>
              <div className="text-sm font-medium text-emerald-500">{stat.delta}</div>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-6 space-y-3">
        {[
          ["Security", 81],
          ["Compliance", 88],
          ["License", 95],
          ["Performance", 84]
        ].map(([label, value]) => (
          <div key={label as string}>
            <div className="mb-1 flex items-center justify-between text-sm">
              <span>{label}</span>
              <span>{value as number}%</span>
            </div>
            <div className="h-2 rounded-full bg-black/10 dark:bg-white/10">
              <div className="h-2 rounded-full bg-[rgb(var(--primary))]" style={{ width: `${value}%` }} />
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
