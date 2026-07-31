import { Card } from "./ui";

const features = [
  ["Multi-agent scans", "Codex-driven specialist agents collaborate and merge into a single report."],
  ["Executive reporting", "Generate PDF, Markdown, JSON, and CSV outputs for leadership and audit teams."],
  ["PR-ready fixes", "Produce code patches, tests, and remediation guidance in one workflow."],
  ["Premium UX", "A dark/light, glassmorphic, keyboard-first dashboard with polished motion."]
];

export function FeatureGrid() {
  return (
    <section className="mx-auto max-w-7xl px-6 py-6 md:py-12">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {features.map(([title, body]) => (
          <Card key={title} className="min-h-44">
            <h3 className="text-lg font-semibold">{title}</h3>
            <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">{body}</p>
          </Card>
        ))}
      </div>
    </section>
  );
}

