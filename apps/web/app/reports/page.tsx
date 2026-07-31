import { DashboardShell } from "@/components/dashboard-shell";
import { ReportsPanel } from "@/components/reports-panel";

export default function ReportsPage() {
  return (
    <DashboardShell title="Reports">
      <ReportsPanel />
    </DashboardShell>
  );
}

