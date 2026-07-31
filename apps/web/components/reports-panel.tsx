"use client";

import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Badge, Card, Button } from "./ui";
import { useSession } from "./session-provider";
import { createReport, fetchReports, fetchScans, fetchOrganizations, type Organization, type Report, type Scan } from "@/lib/api";

function formatDate(value: string | null) {
  if (!value) {
    return "Never";
  }

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
}

function ReportCard({ report }: { report: Report }) {
  return (
    <Card>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold">{report.title}</h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {report.type} · {report.format}
          </p>
        </div>
        <Badge tone="success">Ready</Badge>
      </div>
      <div className="mt-4 text-sm text-slate-500 dark:text-slate-400">
        Generated {formatDate(report.created_at)}
      </div>
      {report.storage_url ? (
        <a className="mt-3 inline-flex text-sm text-[rgb(var(--primary))]" href={report.storage_url} target="_blank" rel="noreferrer">
          Open report artifact
        </a>
      ) : null}
    </Card>
  );
}

export function ReportsPanel() {
  const { token, hydrated } = useSession();
  const queryClient = useQueryClient();
  const [selectedOrganizationId, setSelectedOrganizationId] = useState("");
  const [selectedScanId, setSelectedScanId] = useState("");
  const [reportType, setReportType] = useState("Executive summary");
  const [reportFormat, setReportFormat] = useState("PDF");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const organizationsQuery = useQuery({
    queryKey: ["organizations", token],
    queryFn: () => fetchOrganizations(token ?? ""),
    enabled: hydrated && !!token
  });

  const scansQuery = useQuery({
    queryKey: ["scans", token],
    queryFn: () => fetchScans(token ?? ""),
    enabled: hydrated && !!token
  });

  const reportsQuery = useQuery({
    queryKey: ["reports", token],
    queryFn: () => fetchReports(token ?? ""),
    enabled: hydrated && !!token
  });

  useEffect(() => {
    if (!selectedOrganizationId && organizationsQuery.data?.[0]?.id) {
      setSelectedOrganizationId(organizationsQuery.data[0].id);
    }
  }, [organizationsQuery.data, selectedOrganizationId]);

  useEffect(() => {
    if (!selectedScanId && scansQuery.data?.[0]?.id) {
      setSelectedScanId(scansQuery.data[0].id);
    }
  }, [scansQuery.data, selectedScanId]);

  const createMutation = useMutation({
    mutationFn: async () => {
      if (!token) {
        throw new Error("Sign in first.");
      }
      if (!selectedOrganizationId) {
        throw new Error("Choose an organization first.");
      }
      if (!selectedScanId) {
        throw new Error("Choose a scan first.");
      }

      return createReport(token, {
        organization_id: selectedOrganizationId,
        scan_id: selectedScanId,
        type: reportType,
        format: reportFormat,
        title: `${reportType} - ${reportFormat}`
      });
    },
    onSuccess: async () => {
      setStatusMessage("Report generated successfully.");
      await queryClient.invalidateQueries({ queryKey: ["reports", token] });
    },
    onError: (error) => {
      setStatusMessage(error instanceof Error ? error.message : "Unable to generate report");
    }
  });

  const scans = scansQuery.data ?? [];
  const reports = reportsQuery.data ?? [];
  const organizations = organizationsQuery.data ?? [];
  const latestScan = useMemo(() => scans[0] ?? null, [scans]);

  if (!hydrated || !token) {
    return (
      <Card>
        <h2 className="text-xl font-semibold">Reports</h2>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Sign in to view and generate reports.</p>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card className="space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold">Generate a report</h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Build an export from a scan and keep the compliance team moving.
            </p>
          </div>
          {latestScan ? <Badge tone="info">Latest scan score {latestScan.risk_score}</Badge> : <Badge>No scans</Badge>}
        </div>

        <form
          className="grid gap-4 lg:grid-cols-4"
          onSubmit={(event) => {
            event.preventDefault();
            setStatusMessage(null);
            createMutation.mutate();
          }}
        >
          <label className="space-y-2 lg:col-span-1">
            <div className="text-xs uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">Organization</div>
            <select
              className="w-full rounded-2xl border border-border bg-transparent px-4 py-3 outline-none"
              value={selectedOrganizationId}
              onChange={(event) => setSelectedOrganizationId(event.target.value)}
            >
              {organizations.length === 0 ? <option value="">No organizations available</option> : null}
              {organizations.map((organization: Organization) => (
                <option key={organization.id} value={organization.id}>
                  {organization.name}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-2 lg:col-span-1">
            <div className="text-xs uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">Scan</div>
            <select
              className="w-full rounded-2xl border border-border bg-transparent px-4 py-3 outline-none"
              value={selectedScanId}
              onChange={(event) => setSelectedScanId(event.target.value)}
            >
              {scans.length === 0 ? <option value="">No scans available</option> : null}
              {scans.map((scan: Scan) => (
                <option key={scan.id} value={scan.id}>
                  {scan.id} · {scan.status}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-2 lg:col-span-1">
            <div className="text-xs uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">Type</div>
            <input
              className="w-full rounded-2xl border border-border bg-transparent px-4 py-3 outline-none"
              value={reportType}
              onChange={(event) => setReportType(event.target.value)}
            />
          </label>
          <label className="space-y-2 lg:col-span-1">
            <div className="text-xs uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">Format</div>
            <select
              className="w-full rounded-2xl border border-border bg-transparent px-4 py-3 outline-none"
              value={reportFormat}
              onChange={(event) => setReportFormat(event.target.value)}
            >
              <option>PDF</option>
              <option>CSV</option>
              <option>Markdown</option>
              <option>JSON</option>
            </select>
          </label>
          <div className="lg:col-span-4 flex justify-end">
            <Button type="submit" disabled={createMutation.isPending || scans.length === 0 || organizations.length === 0}>
              {createMutation.isPending ? "Generating..." : "Generate report"}
            </Button>
          </div>
        </form>

        {statusMessage ? <div className="rounded-2xl bg-black/5 px-4 py-3 text-sm dark:bg-white/5">{statusMessage}</div> : null}
        {scansQuery.isLoading ? <div className="text-sm text-slate-500 dark:text-slate-400">Loading scans...</div> : null}
        {reportsQuery.isLoading ? <div className="text-sm text-slate-500 dark:text-slate-400">Loading reports...</div> : null}
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        {reports.map((report) => (
          <ReportCard key={report.id} report={report} />
        ))}
        {!reportsQuery.isLoading && reports.length === 0 ? (
          <Card>
            <div className="text-sm text-slate-500 dark:text-slate-400">No reports generated yet.</div>
          </Card>
        ) : null}
      </div>
    </div>
  );
}
