import { DashboardShell } from "@/components/dashboard-shell";
import { IssuesExplorer } from "@/components/issues-explorer";

export default function IssuesPage() {
  return (
    <DashboardShell title="Issue Explorer">
      <IssuesExplorer />
    </DashboardShell>
  );
}

