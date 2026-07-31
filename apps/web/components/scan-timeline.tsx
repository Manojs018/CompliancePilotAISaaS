import { Card, Badge } from "./ui";

const steps = [
  ["Repository Analyzer", "Architecture mapped", "success"],
  ["Security Agent", "2 critical findings", "danger"],
  ["Compliance Agent", "1 policy gap", "warning"],
  ["Manager Agent", "Report synthesis complete", "info"]
];

export function ScanTimeline() {
  return (
    <Card>
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">Scan Timeline</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Ordered agent execution with live progress.
          </p>
        </div>
        <Badge tone="info">Running</Badge>
      </div>
      <div className="mt-6 space-y-4">
        {steps.map(([label, detail, tone], index) => (
          <div key={label} className="flex gap-4">
            <div className="flex flex-col items-center">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[rgb(var(--primary))] text-xs font-semibold text-white">
                {index + 1}
              </div>
              {index < steps.length - 1 && <div className="mt-2 h-full w-px bg-border" />}
            </div>
            <div className="pb-4">
              <div className="font-medium">{label}</div>
              <div className="text-sm text-slate-500 dark:text-slate-400">{detail}</div>
              <Badge tone={tone as any} className="mt-2">
                {tone}
              </Badge>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
