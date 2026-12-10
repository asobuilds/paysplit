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

function formatNaira(kobo: number) {
  return `₦${(kobo / 100).toLocaleString("en-NG")}`;
}

function formatCompact(kobo: number) {
  const naira = kobo / 100;
  if (naira >= 1_000_000) return `₦${(naira / 1_000_000).toFixed(1)}M`;
  if (naira >= 1_000) return `₦${(naira / 1_000).toFixed(0)}k`;
  return `₦${naira}`;
}

export function CashflowChart({ data }: { data: CashflowPoint[] }) {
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
          No pay cycles yet. Your routed cashflow will appear here.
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
              <Tooltip
                contentStyle={{
                  backgroundColor: "#121215",
                  border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: "0.75rem",
                  color: "#ffffff",
                }}
                labelStyle={{ color: "#9ca3af" }}
                itemStyle={{ color: "#10b981" }}
                formatter={(value) => [formatNaira(Number(value)), "Routed"]}
              />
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
