import { BarChart3 } from "lucide-react";

const bars = [
  { label: "Transfers", value: 72, tone: "bg-[#33A7F5]" },
  { label: "Bills", value: 48, tone: "bg-[#33A7F5]/70" },
  { label: "Savings", value: 60, tone: "bg-[#33A7F5]/50" },
  { label: "Other", value: 26, tone: "bg-[#33A7F5]/30" },
];

export function TransfersBillsChart() {
  return (
    <div className="rounded-2xl border border-white/10 bg-[#121212] p-4 md:p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-white">
            Transfers &amp; Bills
          </h2>
          <p className="mt-1 text-sm text-gray-400">
            Outgoing payments at a glance.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-xs font-medium text-gray-400">
          <BarChart3 className="h-3.5 w-3.5" />
          Preview
        </span>
      </div>

      <div className="mt-6 flex h-[200px] items-end gap-4">
        {bars.map((bar) => (
          <div
            key={bar.label}
            className="flex h-full flex-1 flex-col items-center justify-end gap-2"
          >
            <div
              className={`w-full rounded-t-lg ${bar.tone}`}
              style={{ height: `${bar.value}%` }}
            />
            <span className="text-[10px] font-medium text-gray-500">
              {bar.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
