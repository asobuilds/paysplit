"use client";

import { useState } from "react";
import { GlassCard } from "@/components/ui/GlassCard";
import {
  ArrowUpDown,
  DollarSign,
  Banknote,
  Sparkles,
  CheckCircle,
} from "lucide-react";

interface SplitSimulatorProps {
  monthlyIncome: number;
}

export function SplitSimicator({ monthlyIncome }: SplitSimulatorProps) {
  const [billsPct, setBillsPct] = useState(50);
  const [savingsPct, setSavingsPct] = useState(20);
  const [investmentPct, setInvestmentPct] = useState(20);

  // Calculate derived percentage to ensure sum = 100%
  const remainingPct = 100 - billsPct - savingsPct;
  const investmentPctCtrl = remainingPct < 0 ? 0 : remainingPct;

  const calculateAmount = (pct: number) =>
    Math.round((monthlyIncome / 100) * pct);

  return (
    <div className="w-full max-w-4xl mx-auto px-4 md:px-8">
      <GlassCard className="bg-white/5 border border-white/10 rounded-3xl p-6 md:p-10 shadow-[0_0_50px_rgba(16,185,129,0.1)]">
        <div className="mb-10">
          <label className="block text-zinc-300 mb-2 text-zinc-400 text-base">
            Monthly Income (₦)
            <span className="text-6xl font-bold text-white ml-2">
              {monthlyIncome.toLocaleString("en-NG")}
            </span>
          </label>
          <input
            type="range"
            min="10000"
            max="10000000"
            value={monthlyIncome}
            onChange={(e) => {
              // In a full app, this would update state; for now, read from prop
            }}
            className="w-full appearance-none h-2 rounded-lg bg-white/10 border-b-2 border-emerald-500 accent-emerald-500 focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div className="grid grid-cols-2 gap-6 mb-10">
          <div>
            <label className="block text-zinc-300 text-sm font-medium mb-2">
              Bills
              <span className="text-emerald-400 font-medium text-sm ml-2">
                {billsPct}%
              </span>
            </label>
            <input
              type="range"
              min="0"
              max="100"
              value={billsPct}
              onChange={(e) => {
                const newBills = parseInt(e.target.value);
                setBillsPct(newBills);
                const newInv = Math.max(0, 100 - newBills - savingsPct);
                setInvestmentPct(newInv);
              }}
              className="w-full appearance-none h-2 rounded-lg bg-white/10 border-b-2 border-emerald-500 accent-emerald-500 focus:outline-none focus:border-emerald-500"
            />
            <div className="mt-2 flex items-center justify-between text-xs text-zinc-400">
              <span>Bills</span>
              <span className="text-emerald-400 font-medium">
                {calculateAmount(billsPct).toLocaleString("en-NG")}
              </span>
            </div>
          </div>

          <div>
            <label className="block text-zinc-300 text-sm font-medium mb-2">
              Savings
              <span className="text-emerald-400 font-medium text-sm ml-2">
                {savingsPct}%
              </span>
            </label>
            <input
              type="range"
              min="0"
              max="100"
              value={savingsPct}
              onChange={(e) => {
                const newSavings = parseInt(e.target.value);
                setSavingsPct(newSavings);
                const newInv = Math.max(0, 100 - billsPct - newSavings);
                setInvestmentPct(newInv);
              }}
              className="w-full appearance-none h-2 rounded-lg bg-white/10 border-b-2 border-purple-500 accent-purple-500 focus:outline-none focus:border-purple-500"
            />
            <div className="mt-2 flex items-center justify-between text-xs text-zinc-400">
              <span>Savings</span>
              <span className="text-emerald-400 font-medium">
                {calculateAmount(savingsPct).toLocaleString("en-NG")}
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-6 mb-10">
          <div>
            <div className="h-16 w-16 rounded-full bg-emerald-500/20 flex items-center justify-center mb-3">
              <Sparkles className="h-5 w-5 text-emerald-400" />
            </div>
            <div>
              <p className="text-zinc-300 text-xs">Bills</p>
              <p className="text-emerald-600 text-4xl font-bold">
                {calculateAmount(billsPct).toLocaleString("en-NG")}
              </p>
            </div>
          </div>

          <div>
            <div className="h-16 w-16 rounded-full bg-purple-500/20 flex items-center justify-center mb-3">
              <CheckCircle className="h-5 w-5 text-purple-400" />
            </div>
            <div>
              <p className="text-zinc-300 text-xs">Savings</p>
              <p className="text-purple-600 text-4xl font-bold">
                {calculateAmount(savingsPct).toLocaleString("en-NG")}
              </p>
            </div>
          </div>

          <div>
            <div className="h-16 w-16 rounded-full bg-purple-500/20 flex items-center justify-center mb-3">
              <ArrowUpDown className="h-5 w-5 text-purple-400" />
            </div>
            <div>
              <p className="text-zinc-300 text-xs">Investments</p>
              <p className="text-blue-600 text-4xl font-bold">
                {calculateAmount(investmentPctCtrl).toLocaleString("en-NG")}
              </p>
            </div>
          </div>
        </div>

        <p className="text-zinc-400 text-sm mt-6">
          Percentages always add up to 100%. Adjust the sliders to see how your
          monthly income distributes across Bills, Savings, and Investments.
        </p>
      </GlassCard>
    </div>
  );
}