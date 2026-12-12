"use client";

import React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  Activity,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Download,
  Landmark,
  ReceiptText,
} from "lucide-react";

import { exportToCSV } from "@/lib/export-csv";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { GlassCard } from "@/components/ui/GlassCard";
import { cn } from "@/lib/utils";

interface SplitRecord {
  id: string;
  destinationName?: string;
  rule?: { destinationName: string } | null;
  amount: number;
  status: string;
  paystackReference: string | null;
  createdAt: string | Date;
}

interface PayCycle {
  id: string;
  grossAmount: number;
  status: string;
  createdAt: string | Date;
  splits: SplitRecord[];
}

interface PayCycleTableProps {
  payCycles: PayCycle[];
  currentPage: number;
  totalPages: number;
}

const STATUS_STYLES: Record<string, string> = {
  COMPLETED: "border-emerald-400/20 bg-emerald-400/10 text-emerald-300",
  PROCESSING: "border-amber-400/20 bg-amber-400/10 text-amber-300",
  PENDING: "border-white/10 bg-white/5 text-gray-300",
  FAILED: "border-red-400/20 bg-red-400/10 text-red-300",
};

function StatusBadge({ status, small }: { status: string; small?: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border font-medium",
        small ? "px-2 py-0.5 text-[10px]" : "px-2.5 py-1 text-xs",
        STATUS_STYLES[status] ?? STATUS_STYLES.PENDING
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}

export function PayCycleTable({
  payCycles,
  currentPage,
  totalPages,
}: PayCycleTableProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [openId, setOpenId] = React.useState<string | null>(null);

  // Bulletproof guard: if the server ever passes a null/undefined table
  // (e.g. after a failed Prisma fetch), render a loading state instead of
  // throwing a fatal #441 error.
  if (!payCycles || !Array.isArray(payCycles)) {
    return (
      <div className="p-8 text-center text-white">Loading dashboard data...</div>
    );
  }

  const isOpen = (id: string) => openId === id;

  function goToPage(page: number) {
    if (page < 1 || page > totalPages || page === currentPage) return;
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", String(page));
    router.push(`/dashboard?${params.toString()}#history`);
  }

  function handleExportCSV() {
    const rows = payCycles.map((cycle) => ({
      Date: new Date(cycle.createdAt).toLocaleDateString("en-NG", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
      "Gross Amount (NGN)": (cycle.grossAmount / 100).toFixed(2),
      Status: cycle.status,
      Splits: cycle.splits.map((s) => {
        const name = s.destinationName ?? s.rule?.destinationName ?? "Unknown";
        return `${name}: NGN ${(s.amount / 100).toFixed(2)}`;
      }).join("; "),
    }));
    exportToCSV(rows, `paysplit-history-${new Date().toISOString().slice(0, 10)}.csv`);
  }

  return (
    <GlassCard className="overflow-hidden p-0" id="history">
      <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-400/20 bg-emerald-400/10 text-emerald-300">
            <Activity className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-lg font-semibold text-white">
              Recent Activity &amp; Splits
            </h2>
            <p className="text-xs text-gray-500">
              Every automated payday run and its transfers.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="hidden rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-gray-400 sm:inline-flex">
            {payCycles.length} {payCycles.length === 1 ? "cycle" : "cycles"}
          </span>
          {payCycles.length > 0 && (
            <button
              type="button"
              onClick={handleExportCSV}
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/30 bg-emerald-400/10 px-3 py-1.5 text-xs font-medium text-emerald-300 transition-all hover:bg-emerald-400/20 hover:shadow-[0_0_12px_rgba(16,185,129,0.25)]"
            >
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </button>
          )}
        </div>
      </div>

      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="border-white/10 hover:bg-transparent">
              <TableHead className="w-[20%] text-xs uppercase tracking-wider text-gray-500">
                Date
              </TableHead>
              <TableHead className="w-[24%] text-xs uppercase tracking-wider text-gray-500">
                Gross Amount
              </TableHead>
              <TableHead className="w-[20%] text-xs uppercase tracking-wider text-gray-500">
                Status
              </TableHead>
              <TableHead className="w-[20%] text-xs uppercase tracking-wider text-gray-500">
                Splits
              </TableHead>
              <TableHead className="w-[16%] text-right text-xs uppercase tracking-wider text-gray-500">
                Details
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {payCycles.map((cycle) => (
              <React.Fragment key={cycle.id}>
                <TableRow
                  onClick={() => setOpenId(isOpen(cycle.id) ? null : cycle.id)}
                  className="group cursor-pointer border-white/5 transition-colors hover:bg-white/5"
                >
                  <TableCell className="text-gray-300">
                    {new Date(cycle.createdAt).toLocaleDateString("en-NG", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}
                  </TableCell>
                  <TableCell className="font-medium text-white">
                    ₦{(cycle.grossAmount / 100).toLocaleString("en-NG")}
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={cycle.status} />
                  </TableCell>
                  <TableCell className="text-gray-400">
                    {cycle.splits.length}{" "}
                    {cycle.splits.length === 1 ? "split" : "splits"}
                  </TableCell>
                  <TableCell className="text-right">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-gray-400 transition-colors group-hover:border-white/20 group-hover:text-white">
                      {isOpen(cycle.id) ? (
                        <ChevronUp className="h-4 w-4" />
                      ) : (
                        <ChevronDown className="h-4 w-4" />
                      )}
                    </span>
                  </TableCell>
                </TableRow>

                {isOpen(cycle.id) && (
                  <TableRow className="border-white/5 bg-white/[0.02] hover:bg-white/[0.02]">
                    <TableCell colSpan={5} className="p-0">
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        transition={{ duration: 0.25, ease: "easeOut" }}
                        className="overflow-hidden"
                      >
                        <div className="space-y-2 px-6 py-4">
                          <div className="flex items-center gap-2 pb-1 text-xs font-medium uppercase tracking-wider text-gray-500">
                            <ReceiptText className="h-3.5 w-3.5" />
                            Split Breakdown
                          </div>
                          {cycle.splits.length === 0 ? (
                            <p className="py-3 text-sm text-gray-500">
                              No transfers were recorded for this cycle.
                            </p>
                          ) : (
                            cycle.splits.map((split) => (
                              <div
                                key={split.id}
                                className="flex items-center justify-between gap-4 rounded-xl border border-white/5 bg-[#181818] px-4 py-3"
                              >
                                <div className="flex min-w-0 items-center gap-3">
                                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-gray-400">
                                    <Landmark className="h-4 w-4" />
                                  </span>
                                  <div className="min-w-0">
                                    <p className="truncate text-sm font-medium text-white">
                                      {split.destinationName ??
                                        split.rule?.destinationName ??
                                        "Unknown destination"}
                                    </p>
                                    {split.paystackReference && (
                                      <p className="truncate font-mono text-[11px] text-gray-500">
                                        {split.paystackReference}
                                      </p>
                                    )}
                                  </div>
                                </div>
                                <div className="flex shrink-0 items-center gap-3">
                                  <span className="text-sm font-medium text-white">
                                    ₦{(split.amount / 100).toFixed(2)}
                                  </span>
                                  <StatusBadge status={split.status} small />
                                </div>
                              </div>
                            ))
                          )}
                          {cycle.splits.length > 0 && (
                            <div className="flex items-center justify-between pt-2 text-xs text-gray-500">
                              <span>Automated via Paystack</span>
                              <span>
                                Net routed: ₦
                                {(
                                  cycle.splits.reduce(
                                    (sum, split) => sum + split.amount,
                                    0
                                  ) / 100
                                ).toLocaleString("en-NG")}
                              </span>
                            </div>
                          )}
                        </div>
                      </motion.div>
                    </TableCell>
                  </TableRow>
                )}
              </React.Fragment>
            ))}

            {payCycles.length === 0 && (
              <TableRow className="border-0 hover:bg-transparent">
                <TableCell colSpan={5} className="px-6 py-16 text-center">
                  <div className="mx-auto flex max-w-xs flex-col items-center gap-2">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-gray-500">
                      <Activity className="h-5 w-5" />
                    </span>
                    <p className="text-sm font-medium text-white">
                      No pay cycles yet
                    </p>
                    <p className="text-xs text-gray-500">
                      Simulate your first pay cycle above to see it here.
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-white/10 px-6 py-4">
        <button
          type="button"
          onClick={() => goToPage(currentPage - 1)}
          disabled={currentPage <= 1}
          className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-gray-300 transition-colors hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-white/5 disabled:hover:text-gray-300"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          Previous
        </button>

        <span className="text-xs text-gray-400">
          Page {currentPage} of {totalPages}
        </span>

        <button
          type="button"
          onClick={() => goToPage(currentPage + 1)}
          disabled={currentPage >= totalPages}
          className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-gray-300 transition-colors hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-white/5 disabled:hover:text-gray-300"
        >
          Next
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </GlassCard>
  );
}
