"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export interface CashflowPoint {
  date: string;
  amount: number;
}

interface TooltipPayloadItem {
  value?: number | string;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  label?: string | number;
}

function formatCompact(naira: number) {
  if (naira >= 1_000_000) return `₦${(naira / 1_000_000).toFixed(1)}M`;
  if (naira >= 1_000) return `₦${(naira / 1_000).toFixed(0)}k`;
  return `₦${naira.toLocaleString("en-NG")}`;
}

function CustomTooltip({ active, payload, label }: CustomTooltipProps) {
  if (active && payload && payload.length) {
    const value = Number(payload[0]?.value ?? 0);

    return (
      <div className="rounded-lg border border-white/10 bg-[#121215] p-2 text-sm text-white">
        Date: {label}
        <br />
        Routed: ₦{value.toLocaleString("en-NG")}
      </div>
    );
  }
  return null;
}

export function CashflowChart({ data }: { data: CashflowPoint[] }) {
  // Bulletproof guard: a null/undefined chart payload (e.g. after a failed
  // Prisma fetch) renders a loading state instead of crashing React.
  if (!data || !Array.isArray(data)) {
    return (
      <div className="p-8 text-center text-white">Loading dashboard data...</div>
    );
  }

  // Defensive boundary guard: Recharts must only ever receive a plain array of
  // `{ date: string, amount: number }`. Coerce every entry to primitives so a
  // stray Prisma `Date` (or any non-serializable value) can never crash the
  // chart or the Server -> Client boundary.
  const chartData: CashflowPoint[] = Array.isArray(data)
    ? data.map((point) => ({
        date: String(point?.date ?? ""),
        amount: Number(point?.amount ?? 0),
      }))
    : [];

  return (
    <div className="w-full bg-[#09090b]/70 backdrop-blur-xl border border-white/10 rounded-3xl p-4 shadow-2xl">
      <div className="mb-4">
        <h2 className="text-base font-semibold text-white">
          Cashflow Analytics
        </h2>
        <p className="mt-1 text-sm text-gray-300">
          Historical amounts routed through PaySplit.
        </p>
      </div>

      {chartData.length === 0 ? (
        <div className="flex h-[200px] items-center justify-center rounded-xl border border-dashed border-white/10 text-sm text-gray-400">
          No pay cycles executed yet. Run a pay cycle to see your analytics.
        </div>
      ) : (
        <div className="h-[200px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={chartData}
              margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
            >
              <defs>
                <linearGradient id="cashflowFill" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="5%"
                    stopColor="#10b981"
                    stopOpacity={0.35}
                  />
                  <stop
                    offset="95%"
                    stopColor="#10b981"
                    stopOpacity={0}
                  />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#ffffff20"
                vertical={false}
              />
              <XAxis
                dataKey="date"
                stroke="#ffffff40"
                tickLine={false}
                axisLine={false}
                tick={{ fill: "#ffffff", fontSize: 12 }}
              />
              <YAxis
                stroke="#ffffff40"
                tickLine={false}
                axisLine={false}
                tick={{ fill: "#ffffff", fontSize: 12 }}
                tickFormatter={(value) => formatCompact(Number(value))}
                width={64}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="amount"
                stroke="#10b981"
                strokeWidth={2}
                fill="url(#cashflowFill)"
                activeDot={{ r: 4, fill: "#10b981" }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
