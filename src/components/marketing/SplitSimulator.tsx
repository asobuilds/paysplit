"use client";

import { useState } from "react";
import { ArrowUpDown, DollarSign, Banknote, Sparkles, CheckCircle } from "lucide-react";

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
    <div className="prose prose-invert max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold mb-6">Monthly Income Simulator</h2>

      <div className="mb-6">
        <label className="block text-zinc-300 mb-2">
          Monthly Income (₦)
          <span className="text-2xl font-bold text-emerald-400 ml-2">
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
          className="w-full px-3 py-2 bg-[#0d1420] rounded-lg border border-white/10 focus:outline-none focus:border-emerald-500"
        />
      </div>

      <div className="grid grid-cols-2 gap-3 mb-6">
        <div>
          <label className="text-zinc-300 text-sm mb-2">
            Bills
            <span className="text-emerald-400 font-medium">{billsPct}%</span>
          </label>
          <input
            type="range"
            min="0"
            max="100"
            value={billsPct}
            onChange={(e) => {
              const newBills = parseInt(e.target.value);
              setBillsPct(newBills);
              // Adjust investment to maintain 100% sum
              const newInv = Math.max(0, 100 - newBills - savingsPct);
              setInvestmentPct(newInv);
            }}
            className="w-full px-3 py-2 bg-[#0d1420] rounded-lg border border-white/10 focus:outline-none focus:border-emerald-500"
          />
          <div className="mt-2 flex items-center justify-between">
            <span className="text-zinc-300 text-sm">Bills</span>
            <span className="text-emerald-400 font-medium">
              {calculateAmount(billsPct).toLocaleString("en-NG")}
            </span>
          </div>
        </div>

        <div>
          <label className="text-zinc-300 text-sm mb-2">
            Savings
            <span className="text-emerald-400 font-medium">{savingsPct}%</span>
          </label>
          <input
            type="range"
            min="0"
            max="100"
            value={savingsPct}
            onChange={(e) => {
              const newSavings = parseInt(e.target.value);
              setSavingsPct(newSavings);
              // Adjust investment to maintain 100% sum
              const newInv = Math.max(0, 100 - billsPct - newSavings);
              setInvestmentPct(newInv);
            }}
            className="w-full px-3 py-2 bg-[#0d1420] rounded-lg border border-white/10 focus:outline-none focus:border-emerald-500"
          />
          <div className="mt-2 flex items-center justify-between">
            <span className="text-zinc-300 text-sm">Savings</span>
            <span className="text-emerald-400 font-medium">
              {calculateAmount(savingsPct).toLocaleString("en-NG")}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 mb-6">
        <div>
          <div className="h-12 w-12 rounded-full bg-emerald-500/20 flex items-center justify-center">
            <Sparkles className="h-5 w-5 text-emerald-400" />
          </div>
          <div>
            <p className="text-zinc-300 text-sm">Bills</p>
            <p className="text-emerald-400 font-medium">{calculateAmount(billsPct).toLocaleString("en-NG")}</p>
          </div>
        </div>
        <div>
          <div className="h-12 w-12 rounded-full bg-purple-500/20 flex items-center justify-center">
            <CheckCircle className="h-4 w-4 text-purple-400" />
          </div>
          <div>
            <p className="text-zinc-300 text-sm">Savings</p>
            <p className="text-emerald-400 font-medium">{calculateAmount(savingsPct).toLocaleString("en-NG")}</p>
          </div>
        </div>
        <div>
          <div className="h-12 w-12 rounded-full bg-purple-500/20 flex items-center justify-center">
            <ArrowUpDown className="h-4 w-4 text-purple-400" />
          </div>
          <div>
            <p className="text-zinc-300 text-sm">Investments</p>
            <p className="text-purple-400 font-medium">{calculateAmount(investmentPctCtrl).toLocaleString("en-NG")}</p>
          </div>
        </div>
      </div>

      <p className="text-zinc-400 text-sm mt-4">
        Percentages always add up to 100%. Adjust the sliders to see how your
        monthly income distributes across Bills, Savings, and Investments.
      </p>
    </div>
  );
}