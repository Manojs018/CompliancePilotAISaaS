import Link from "next/link";
import { Button, Card } from "./ui";

export function CTA() {
  return (
    <section className="mx-auto max-w-7xl px-6 py-6 pb-20 md:py-12">
      <Card className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
        <div>
          <h2 className="text-3xl font-semibold">Ready to start scanning?</h2>
          <p className="mt-2 text-slate-600 dark:text-slate-300">
            Connect a repository, launch the first scan, and let the agents produce your risk
            baseline.
          </p>
        </div>
        <Link
          href="/dashboard"
          className="inline-flex items-center justify-center rounded-xl bg-[rgb(var(--primary))] px-4 py-2 text-sm font-medium text-white shadow-glow transition hover:opacity-90"
        >
          Open dashboard
        </Link>
      </Card>
    </section>
  );
}
