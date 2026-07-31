"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Button, Badge } from "./ui";
import { ThemeToggle } from "./theme-toggle";
import { cx } from "@/lib/cx";

const navItems = [
  ["Dashboard", "/dashboard"],
  ["Repositories", "/repositories"],
  ["Issues", "/issues"],
  ["Reports", "/reports"],
  ["Settings", "/settings"]
] as const;

const quickActions = [
  ["Open repositories", "/repositories"],
  ["Review issues", "/issues"],
  ["Generate reports", "/reports"],
  ["Workspace settings", "/settings"]
] as const;

export function DashboardShell({
  children,
  title = "Dashboard"
}: {
  children: ReactNode;
  title?: string;
}) {
  const pathname = usePathname();
  const [paletteOpen, setPaletteOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setPaletteOpen(false);
      }
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPaletteOpen((current) => !current);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <div className="min-h-screen">
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-4 lg:grid-cols-[240px_1fr] lg:px-6">
        <aside className="glass rounded-3xl p-4">
          <div className="flex items-center justify-between px-2 py-2">
            <div>
              <div className="text-sm font-semibold">CompliancePilot AI</div>
              <div className="text-xs text-slate-500 dark:text-slate-400">Autonomous scanning</div>
            </div>
            <Badge tone="success">Live</Badge>
          </div>
          <nav className="mt-4 space-y-1">
            {navItems.map(([label, href]) => (
              <Link
                key={href}
                href={href}
                className={cx(
                  "block rounded-2xl px-3 py-2 text-sm transition hover:bg-black/5 dark:hover:bg-white/5",
                  pathname === href && "bg-[rgb(var(--muted))] font-medium"
                )}
              >
                {label}
              </Link>
            ))}
          </nav>
          <div className="mt-6 rounded-2xl bg-black/5 p-4 dark:bg-white/5">
            <div className="text-sm font-medium">Active scan</div>
            <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Northwind Labs/payments-api
            </div>
            <div className="mt-3 h-2 rounded-full bg-black/10 dark:bg-white/10">
              <div className="h-2 w-[72%] rounded-full bg-[rgb(var(--primary))]" />
            </div>
          </div>
        </aside>
        <main className="space-y-6">
          <header className="glass flex flex-col gap-4 rounded-3xl px-5 py-4 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="text-sm text-slate-500 dark:text-slate-400">Workspace</div>
              <h1 className="text-2xl font-semibold">{title}</h1>
            </div>
            <div className="flex flex-wrap gap-3">
              <ThemeToggle />
              <Button variant="secondary" onClick={() => setPaletteOpen(true)}>
                Command palette
              </Button>
              <Link
                href="/repositories#connect"
                className="inline-flex items-center justify-center rounded-xl bg-[rgb(var(--primary))] px-4 py-2 text-sm font-medium text-white shadow-glow transition hover:opacity-90"
              >
                Connect repo
              </Link>
            </div>
          </header>
          {children}
        </main>
      </div>

      {paletteOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 backdrop-blur-sm">
          <div className="glass w-full max-w-xl rounded-3xl p-5 shadow-glow">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm uppercase tracking-[0.24em] text-slate-500">Quick actions</div>
                <h2 className="mt-1 text-2xl font-semibold">Command palette</h2>
              </div>
              <Button variant="ghost" onClick={() => setPaletteOpen(false)}>
                Close
              </Button>
            </div>
            <div className="mt-5 grid gap-3">
              {quickActions.map(([label, href]) => (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setPaletteOpen(false)}
                  className="rounded-2xl bg-black/5 px-4 py-3 text-sm font-medium transition hover:bg-black/10 dark:bg-white/5 dark:hover:bg-white/10"
                >
                  {label}
                </Link>
              ))}
            </div>
            <div className="mt-4 text-xs text-slate-500 dark:text-slate-400">Tip: press <span className="font-medium">Ctrl/⌘ + K</span> anywhere in the dashboard.</div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
