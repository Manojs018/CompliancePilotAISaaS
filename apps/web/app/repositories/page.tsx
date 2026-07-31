import { DashboardShell } from "@/components/dashboard-shell";
import { RepositoriesPanel } from "@/components/repositories-panel";

export default function RepositoriesPage() {
  return (
    <DashboardShell title="Repositories">
      <RepositoriesPanel />
    </DashboardShell>
  );
}
