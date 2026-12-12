"use client";

import { Download } from "lucide-react";

import { exportToCSV } from "@/lib/export-csv";

interface TransactionsExportButtonProps {
  rows: Record<string, string | number>[];
}

export function TransactionsExportButton({
  rows,
}: TransactionsExportButtonProps) {
  function handleExport() {
    exportToCSV(
      rows,
      `paysplit-transactions-${new Date().toISOString().slice(0, 10)}.csv`
    );
  }

  return (
    <button
      type="button"
      onClick={handleExport}
      disabled={rows.length === 0}
      className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/30 bg-emerald-400/10 px-3 py-1.5 text-xs font-medium text-emerald-300 transition-all hover:bg-emerald-400/20 hover:shadow-[0_0_12px_rgba(16,185,129,0.25)] disabled:cursor-not-allowed disabled:opacity-50"
    >
      <Download className="h-3.5 w-3.5" />
      Download CSV
    </button>
  );
}
