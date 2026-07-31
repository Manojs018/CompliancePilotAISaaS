import { Card, Badge } from "./ui";
import { issues } from "@/lib/data";

export function IssuesTable() {
  return (
    <Card>
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">Open Issues</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            A prioritized view of findings across all scans.
          </p>
        </div>
        <Badge>11 open</Badge>
      </div>
      <div className="mt-6 overflow-hidden rounded-2xl border border-border">
        <table className="w-full text-left text-sm">
          <thead className="bg-black/5 text-slate-500 dark:bg-white/5 dark:text-slate-400">
            <tr>
              <th className="px-4 py-3">Issue</th>
              <th className="px-4 py-3">Severity</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Agent</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {issues.map((item) => (
              <tr key={item.id} className="border-t border-border">
                <td className="px-4 py-4">
                  <div className="font-medium">{item.title}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {item.id} · {item.repo}
                  </div>
                </td>
                <td className="px-4 py-4">
                  <Badge tone={item.severity === "critical" ? "danger" : item.severity === "high" ? "warning" : "neutral"}>
                    {item.severity}
                  </Badge>
                </td>
                <td className="px-4 py-4">{item.category}</td>
                <td className="px-4 py-4">{item.agent}</td>
                <td className="px-4 py-4">{item.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
