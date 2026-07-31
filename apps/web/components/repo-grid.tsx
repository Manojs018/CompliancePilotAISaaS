import { repositories } from "@/lib/data";
import { Card, Badge } from "./ui";

export function RepoGrid() {
  return (
    <div className="grid gap-4 xl:grid-cols-3">
      {repositories.map((repo) => (
        <Card key={repo.name}>
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-lg font-semibold">{repo.name}</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {repo.language} · branch {repo.branch}
              </p>
            </div>
            <Badge tone="success">{repo.score}/100</Badge>
          </div>
          <div className="mt-4 h-2 rounded-full bg-black/10 dark:bg-white/10">
            <div className="h-2 rounded-full bg-[rgb(var(--accent))]" style={{ width: `${repo.score}%` }} />
          </div>
          <div className="mt-4 text-sm text-slate-500 dark:text-slate-400">
            Last scan {repo.scan}
          </div>
        </Card>
      ))}
    </div>
  );
}

