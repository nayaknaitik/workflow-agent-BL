"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { CategoryCharts } from "@/components/Chart";

type RecentItem = {
  query: string;
  category: string;
  confidence: number;
  needsHuman: boolean;
  createdAt: string;
};

type StatsResponse = {
  total: number;
  distribution: Record<string, number>;
  percentages: Record<string, number>;
  recent?: RecentItem[];
};

function formatTime(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString();
}

export default function DashboardPage() {
  const [stats, setStats] = useState<StatsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showEscalatedOnly, setShowEscalatedOnly] = useState(false);

  const recent = useMemo(() => {
    const items = stats?.recent ?? [];
    if (!showEscalatedOnly) return items;
    return items.filter((r) => r.needsHuman);
  }, [stats, showEscalatedOnly]);

  async function load() {
    setError(null);
    try {
      const res = await fetch("/api/stats", { cache: "no-store" });
      if (!res.ok) {
        const text = await res.text().catch(() => "");
        throw new Error(text || `Request failed (${res.status})`);
      }
      const data = (await res.json()) as StatsResponse;
      setStats(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load stats.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
    const id = window.setInterval(() => void load(), 5000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <main className="space-y-6">
      <header className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
          <p className="mt-1 text-sm text-slate-600">
            Auto-refreshes every 5 seconds.
          </p>
        </div>
        <Link
          className="inline-flex w-fit items-center justify-center rounded-md border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50"
          href="/"
        >
          Back to form
        </Link>
      </header>

      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Total queries
          </div>
          <div className="mt-2 text-3xl font-semibold tabular-nums">
            {stats?.total ?? (loading ? "…" : 0)}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:col-span-2">
          <div className="flex items-center justify-between">
            <div className="text-sm font-semibold text-slate-900">Status</div>
            <button
              type="button"
              onClick={() => void load()}
              className="rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-sm hover:bg-slate-50"
              disabled={loading}
            >
              Refresh
            </button>
          </div>
          <div className="mt-2 text-sm text-slate-600">
            {loading ? "Loading…" : error ? error : "OK"}
          </div>
        </div>
      </section>

      {stats ? <CategoryCharts stats={stats} /> : null}

      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
          <div className="text-sm font-semibold text-slate-900">Recent queries</div>
          <label className="flex items-center gap-2 text-xs text-slate-600">
            <input
              type="checkbox"
              checked={showEscalatedOnly}
              onChange={(e) => setShowEscalatedOnly(e.target.checked)}
              className="rounded border-slate-300"
            />
            Show only escalated queries
          </label>
        </div>
        {recent.length === 0 ? (
          <div className="text-sm text-slate-600">
            No queries yet. Submit one from the form page.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {recent.map((r, idx) => (
              <div key={idx} className={`py-3 ${r.needsHuman ? "bg-red-50 -mx-4 px-4 border-l-4 border-red-500" : ""}`}>
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium text-slate-900">
                      {r.query}
                    </div>
                    <div className="mt-1 text-xs text-slate-500">
                      {formatTime(r.createdAt)}
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-wrap gap-2">
                    {r.needsHuman && (
                      <span className="rounded bg-red-500 px-2 py-1 text-xs font-medium text-white">
                        Needs Human Attention
                      </span>
                    )}
                    <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${r.needsHuman ? "bg-red-100 text-red-700" : "bg-slate-100 text-slate-700"}`}>
                      {r.category}
                    </span>
                    <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${r.needsHuman ? "bg-red-600 text-white" : "bg-slate-900 text-white"}`}>
                      {Math.round((Number.isFinite(r.confidence) ? r.confidence : 0) * 100)}%
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

