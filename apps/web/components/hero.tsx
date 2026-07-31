"use client";

import Link from "next/link";
import { Button, Card, Badge } from "./ui";
import { motion } from "framer-motion";

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="mx-auto max-w-7xl px-6 py-20 md:py-28">
        <div className="grid items-center gap-12 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="max-w-2xl">
            <Badge tone="info" className="mb-5">
              Autonomous repository compliance, security, and remediation
            </Badge>
            <h1 className="text-5xl font-semibold tracking-tight text-balance md:text-7xl">
              CompliancePilot AI
            </h1>
            <p className="mt-6 text-lg leading-8 text-slate-600 dark:text-slate-300">
              Continuous GitHub repository analysis powered by autonomous Codex agents that detect
              risks, explain root causes, and generate fixes with executive-grade reporting.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/login"
                className="inline-flex items-center justify-center rounded-xl bg-[rgb(var(--primary))] px-4 py-2 text-sm font-medium text-white shadow-glow transition hover:opacity-90"
              >
                Connect GitHub
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex items-center justify-center rounded-xl bg-[rgb(var(--muted))] px-4 py-2 text-sm font-medium text-[rgb(var(--foreground))] transition hover:opacity-90"
              >
                View dashboard
              </Link>
            </div>
            <div className="mt-10 grid grid-cols-3 gap-4">
              {[
                ["84", "risk score"],
                ["91", "compliance"],
                ["42", "repos monitored"]
              ].map(([value, label]) => (
                <Card key={label} className="p-4">
                  <div className="text-2xl font-semibold">{value}</div>
                  <div className="text-sm text-slate-500 dark:text-slate-400">{label}</div>
                </Card>
              ))}
            </div>
          </div>
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
          >
            <Card className="relative overflow-hidden p-0">
              <div className="border-b border-white/10 px-5 py-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-medium">Live scan</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      payments-service · running
                    </div>
                  </div>
                  <Badge tone="warning">87% complete</Badge>
                </div>
              </div>
              <div className="space-y-4 p-5">
                {[
                  ["Repository Analyzer", "Architecture mapped", "success"],
                  ["Security Agent", "3 critical issues", "danger"],
                  ["Compliance Agent", "GDPR gap detected", "warning"],
                  ["Fix Agent", "Patch bundle generated", "info"]
                ].map(([name, detail, tone]) => (
                  <div key={name} className="flex items-center justify-between rounded-2xl bg-black/5 px-4 py-3 dark:bg-white/5">
                    <div>
                      <div className="font-medium">{name}</div>
                      <div className="text-sm text-slate-500 dark:text-slate-400">{detail}</div>
                    </div>
                    <Badge tone={tone === 'success' ? 'success' : tone === 'danger' ? 'danger' : tone === 'warning' ? 'warning' : 'info'}>Active</Badge>
                  </div>
                ))}
              </div>
            </Card>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
