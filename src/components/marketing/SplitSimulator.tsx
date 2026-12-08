"use client";

import { useState } from "react";
import { GlassCard } from "@/components/ui/GlassCard";

interface SplitSimulatorProps {
  monthlyIncome: number;
}

export function SplitSimulator({ monthlyIncome }: SplitSimulatorProps) {
  const [billsPct, setBillsPct] = useState(50);
  const [savingsPct, setSavingsPct] = useState(20);
  const investmentPct = Math.max(0, 100 - billsPct - savingsPct);

  const naira = (pct: number) =>
    `₦${Math.round((monthlyIncome / 100) * pct).toLocaleString("en-NG")}`;

  const breakdown = [
    { label: "Bills", pct: billsPct, bar: "bg-emerald-500", text: "text-emerald-400" },
    { label: "Savings", pct: savingsPct, bar: "bg-purple-500", text: "text-purple-400" },
    { label: "Investments", pct: investmentPct, bar: "bg-blue-500", text: "text-blue-400" },
  ];

  return (
    <div className="max-w-4xl mx-auto">
      <GlassCard className="p-6 md:p-8">
        <div className="grid md:grid-cols-2 gap-8">
          {/* Left: income + sliders */}
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">
                Monthly Income (₦)
              </label>
              <div className="text-3xl font-bold text-white">
                {monthlyIncome.toLocaleString("en-NG")}
              </div>
              <input
                type="range"
                min="10000"
                max="10000000"
                value={monthlyIncome}
                onChange={() => {
                  /* marketing demo: value comes from the prop */
                }}
                className="mt-4 w-full h-2 rounded-full bg-white/10 accent-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.8)] focus:outline-none"
              />
            </div>

            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-300">Bills</span>
                  <span className="text-emerald-400 font-medium">{billsPct}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={billsPct}
                  onChange={(e) => setBillsPct(parseInt(e.target.value))}
                  className="w-full h-2 rounded-full bg-white/10 accent-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.8)] focus:outline-none"
                />
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-300">Savings</span>
                  <span className="text-purple-400 font-medium">{savingsPct}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={savingsPct}
                  onChange={(e) => setSavingsPct(parseInt(e.target.value))}
                  className="w-full h-2 rounded-full bg-white/10 accent-purple-500 shadow-[0_0_10px_rgba(130,81,238,0.8)] focus:outline-none"
                />
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-300">Investments</span>
                  <span className="text-blue-400 font-medium">{investmentPct}%</span>
                </div>
                <p className="text-xs text-gray-500">Auto-balances so totals stay at 100%.</p>
              </div>
            </div>
          </div>

          {/* Right: visual breakdown (horizontal bars) */}
          <div>
            <p className="text-base font-semibold text-white mb-4">
              Where your money goes
            </p>
            <div className="space-y-5">
              {breakdown.map((b) => (
                <div key={b.label}>
                  <div className="flex justify-between text-sm mb-1.5">
                    <span className="text-gray-300">{b.label}</span>
                    <span className={`${b.text} font-medium`}>{naira(b.pct)}</span>
                  </div>
                  <div className="h-3 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className={`h-3 rounded-full ${b.bar}`}
                      style={{ width: `${b.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <p className="text-sm text-gray-400 mt-6">
          Adjust the sliders to see how your monthly income distributes across
          Bills, Savings, and Investments.
        </p>
      </GlassCard>
    </div>
  );
}
