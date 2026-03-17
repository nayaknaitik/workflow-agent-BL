"use client";

import {
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type Stats = {
  total: number;
  distribution: Record<string, number>;
  percentages: Record<string, number>;
};

const COLORS = [
  "#0f172a",
  "#334155",
  "#475569",
  "#64748b",
  "#94a3b8",
  "#cbd5e1",
  "#e2e8f0",
];

export function CategoryCharts({ stats }: { stats: Stats }) {
  const entries = Object.entries(stats.distribution ?? {});
  const data = entries.map(([name, value]) => ({
    name,
    value,
    pct: stats.percentages?.[name] ?? 0,
  }));

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-3 flex items-baseline justify-between">
          <div className="text-sm font-semibold text-slate-900">Percentages</div>
          <div className="text-xs text-slate-500">Pie</div>
        </div>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Tooltip
                formatter={(value: unknown, _name: unknown, props: any) => {
                  const pct = typeof props?.payload?.pct === "number" ? props.payload.pct : 0;
                  return [`${pct.toFixed(1)}%`, "Share"];
                }}
              />
              <Pie
                data={data}
                dataKey="value"
                nameKey="name"
                innerRadius={55}
                outerRadius={85}
                paddingAngle={2}
              >
                {data.map((_entry, idx) => (
                  <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-2 grid gap-2">
          {data.map((d, idx) => (
            <div key={d.name} className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <span
                  className="inline-block h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: COLORS[idx % COLORS.length] }}
                />
                <span className="text-slate-700">{d.name}</span>
              </div>
              <span className="tabular-nums text-slate-600">{d.pct.toFixed(1)}%</span>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-3 flex items-baseline justify-between">
          <div className="text-sm font-semibold text-slate-900">Counts</div>
          <div className="text-xs text-slate-500">Bar</div>
        </div>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 8, right: 12, bottom: 8, left: 0 }}>
              <XAxis
                dataKey="name"
                tick={{ fontSize: 11 }}
                interval={0}
                height={70}
                angle={-25}
                textAnchor="end"
              />
              <YAxis allowDecimals={false} tick={{ fontSize: 11 }} width={30} />
              <Tooltip formatter={(v: unknown) => [String(v), "Count"]} />
              <Bar dataKey="value" fill="#0f172a" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

