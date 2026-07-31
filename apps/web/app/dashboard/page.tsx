import { DashboardShell } from "@/components/dashboard-shell";
import { LiveOverview } from "@/components/live-overview";
import { RiskOverview } from "@/components/risk-overview";
import { ScanTimeline } from "@/components/scan-timeline";
import { IssuesTable } from "@/components/issues-table";

export default function DashboardPage() {
  return (
    <DashboardShell>
      <LiveOverview />
      <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <RiskOverview />
        <ScanTimeline />
      </div>
      <IssuesTable />
    </DashboardShell>
  );
}
