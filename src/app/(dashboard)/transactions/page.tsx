import { redirect } from "next/navigation";
import {
  ArrowDownLeft,
  ArrowUpRight,
  ReceiptText,
  WalletCards,
} from "lucide-react";

import { TransactionsExportButton } from "@/components/TransactionsExportButton";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

type LedgerType = "DEBIT" | "CREDIT";

interface LedgerRow {
  id: string;
  date: string;
  description: string;
  account: string;
  type: LedgerType;
  amount: number;
}

interface SerializedLedgerEntry {
  id: string;
  createdAt: string;
  description: string;
  accountName: string;
  type: string;
  amount: number;
  payCycleId: string | null;
}

function formatNaira(kobo: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
  }).format(kobo / 100);
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-NG", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

export default async function TransactionsPage() {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  const { userId } = session;

  const ledgerEntries = await prisma.ledgerEntry
    .findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    })
    .catch(() => []);

  const serializedEntries = JSON.parse(
    JSON.stringify(ledgerEntries)
  ) as SerializedLedgerEntry[];

  const transactions: LedgerRow[] = serializedEntries.map((entry) => ({
    id: entry.id,
    date: entry.createdAt,
    description: entry.description,
    account: entry.accountName,
    type: entry.type === "CREDIT" ? "CREDIT" : "DEBIT",
    amount: entry.amount,
  }));

  const totalCredits = transactions
    .filter((transaction) => transaction.type === "CREDIT")
    .reduce((sum, transaction) => sum + transaction.amount, 0);
  const totalDebits = transactions
    .filter((transaction) => transaction.type === "DEBIT")
    .reduce((sum, transaction) => sum + transaction.amount, 0);

  const csvRows = transactions.map((transaction) => ({
    Date: formatDate(transaction.date),
    Description: transaction.description,
    Account: transaction.account,
    Type: transaction.type,
    "Amount (NGN)": (transaction.amount / 100).toFixed(2),
  }));

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-gradient-to-br from-[#09090b] via-[#041210] to-[#0a1a1a] pb-32">
      <div className="pointer-events-none absolute inset-x-0 top-0 z-0 h-72 bg-gradient-to-b from-emerald-500/10 via-transparent to-transparent" />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pt-12 md:px-8">
        <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="flex items-center gap-2 text-sm font-medium text-emerald-300">
              <ReceiptText className="h-4 w-4" />
              Ledger
            </p>
            <h1 className="mt-2 bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-3xl font-bold tracking-tight text-transparent md:text-4xl">
              Transactions
            </h1>
            <p className="mt-2 max-w-lg bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-lg font-semibold text-transparent md:text-xl">
              Every debit and credit across your pay cycles.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1.5 text-xs font-medium text-emerald-300">
              <ArrowDownLeft className="h-3.5 w-3.5" />
              Credits {formatNaira(totalCredits)}
            </span>
            <span className="inline-flex items-center gap-2 rounded-full border border-red-400/20 bg-red-400/10 px-3 py-1.5 text-xs font-medium text-red-300">
              <ArrowUpRight className="h-3.5 w-3.5" />
              Debits {formatNaira(totalDebits)}
            </span>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#121212] shadow-2xl">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 px-6 py-5">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-400/20 bg-emerald-400/10 text-emerald-300">
                <WalletCards className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-lg font-semibold text-white">
                  Ledger History
                </h2>
                <p className="text-xs text-gray-500">
                  {transactions.length}{" "}
                  {transactions.length === 1
                    ? "ledger entry"
                    : "ledger entries"}
                  .
                </p>
              </div>
            </div>

            <TransactionsExportButton rows={csvRows} />
          </div>

          {transactions.length === 0 ? (
            <div className="flex flex-col items-center gap-3 px-6 py-16 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-400/20 bg-emerald-400/10 text-emerald-300">
                <ReceiptText className="h-7 w-7" />
              </span>
              <h3 className="text-lg font-semibold text-white">
                No transactions yet
              </h3>
              <p className="max-w-sm text-sm text-gray-400">
                Run a pay cycle to see your history.
              </p>
            </div>
          ) : (
            <div className="w-full overflow-x-auto pb-4">
              <table className="w-full min-w-[800px] text-left text-sm">
                <thead>
                  <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-gray-500">
                    <th className="px-6 py-4 font-medium">Date</th>
                    <th className="px-6 py-4 font-medium">Description</th>
                    <th className="px-6 py-4 font-medium">Account</th>
                    <th className="px-6 py-4 font-medium">Type</th>
                    <th className="px-6 py-4 text-right font-medium">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((transaction) => {
                    const isCredit = transaction.type === "CREDIT";
                    const Icon = isCredit ? ArrowDownLeft : ArrowUpRight;

                    return (
                      <tr
                        key={transaction.id}
                        className="border-b border-white/5 transition-colors last:border-0 hover:bg-white/5"
                      >
                        <td className="whitespace-nowrap px-6 py-4 text-gray-400">
                          {formatDate(transaction.date)}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <span
                              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${
                                isCredit
                                  ? "border-emerald-400/20 bg-emerald-400/10 text-emerald-300"
                                  : "border-red-400/20 bg-red-400/10 text-red-300"
                              }`}
                            >
                              <Icon className="h-4 w-4" />
                            </span>
                            <p className="truncate font-medium text-white">
                              {transaction.description}
                            </p>
                          </div>
                        </td>
                        <td className="px-6 py-4 font-mono text-xs text-gray-300">
                          {transaction.account}
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`text-xs font-semibold ${
                              isCredit ? "text-emerald-400" : "text-red-400"
                            }`}
                          >
                            {transaction.type}
                          </span>
                        </td>
                        <td
                          className={`whitespace-nowrap px-6 py-4 text-right font-semibold ${
                            isCredit ? "text-emerald-400" : "text-red-400"
                          }`}
                        >
                          {isCredit ? "+" : "-"}
                          {formatNaira(transaction.amount)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
