import { DashboardShell } from "@/components/dashboard-shell";
import { SettingsPanel } from "@/components/settings-panel";

export default function SettingsPage() {
  return (
    <DashboardShell title="Settings">
      <SettingsPanel />
    </DashboardShell>
  );
}

