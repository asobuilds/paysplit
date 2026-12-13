import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ReceiptText } from "lucide-react";

import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

const INVOICE_STATUSES = ["PENDING", "PAID", "OVERDUE"] as const;
type InvoiceStatus = (typeof INVOICE_STATUSES)[number];

const STATUS_META: Record<
  InvoiceStatus,
  { label: string; badge: string; dot: string }
> = {
  PENDING: {
    label: "Pending",
    badge: "border-amber-400/20 bg-amber-400/10 text-amber-400",
    dot: "bg-amber-400",
  },
  PAID: {
    label: "Paid",
    badge: "border-emerald-400/20 bg-emerald-400/10 text-emerald-400",
    dot: "bg-emerald-400",
  },
  OVERDUE: {
    label: "Overdue",
    badge: "border-red-400/20 bg-red-400/10 text-red-400",
    dot: "bg-red-400",
  },
};

const FILTERS: { label: string; value?: InvoiceStatus }[] = [
  { label: "All" },
  { label: "Pending", value: "PENDING" },
  { label: "Paid", value: "PAID" },
  { label: "Overdue", value: "OVERDUE" },
];

function isInvoiceStatus(value: string | undefined): value is InvoiceStatus {
  return INVOICE_STATUSES.includes(value as InvoiceStatus);
}

function formatNaira(kobo: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(kobo / 100);
}

function formatDate(value: Date) {
  return new Intl.DateTimeFormat("en-NG", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

export default async function InvoicesPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string | string[] }>;
}) {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  const resolvedSearchParams = await searchParams;
  const rawStatus = Array.isArray(resolvedSearchParams.status)
    ? resolvedSearchParams.status[0]
    : resolvedSearchParams.status;
  const status = isInvoiceStatus(rawStatus) ? rawStatus : undefined;

  const invoices = await prisma.invoice
    .findMany({
      where: {
        userId: session.userId,
        ...(status ? { status } : {}),
      },
      orderBy: { dueDate: "asc" },
    })
    .catch(() => []);

  return (
    <div className="relative min-h-[calc(100vh-80px)] w-full overflow-hidden">
      <Image
        src="/images/desk-calculator.jpg"
        fill
        className="object-cover object-center z-0 opacity-30"
        alt="Background"
        priority
      />
      <div className="absolute inset-0 bg-[#09090b]/80 z-0" />
      <div className="relative z-10 p-4 md:p-8">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="flex items-center gap-2 text-sm font-medium text-[#33A7F5]">
              <ReceiptText className="h-4 w-4" />
              Billing
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-white md:text-4xl">
              Invoices
            </h1>
            <p className="mt-2 text-sm text-gray-400">
              Track client invoices, due dates, and payment status.
            </p>
          </div>
          <span className="inline-flex w-fit items-center rounded-full border border-white/10 bg-[#121212] px-3 py-1.5 text-xs font-medium text-gray-400">
            {invoices.length} {invoices.length === 1 ? "invoice" : "invoices"}
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {FILTERS.map((filter) => {
            const active = status === filter.value;
            const href = filter.value
              ? `/invoices?status=${filter.value}`
              : "/invoices";

            return (
              <Link
                key={filter.label}
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-full border px-4 py-2 text-sm font-medium transition-colors",
                  active
                    ? "border-[#33A7F5]/30 bg-[#33A7F5]/10 text-[#33A7F5]"
                    : "border-white/10 bg-[#121212] text-gray-400 hover:border-white/20 hover:text-white"
                )}
              >
                {filter.label}
              </Link>
            );
          })}
        </div>

        <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#121212] shadow-sm">
          <div className="flex items-center justify-between gap-4 border-b border-white/10 px-6 py-5">
            <div>
              <h2 className="text-lg font-semibold text-white">
                Invoice Ledger
              </h2>
              <p className="text-xs text-gray-500">
                {status
                  ? `Showing ${status.toLowerCase()} invoices`
                  : "All invoices for your account"}
              </p>
            </div>
          </div>

          {invoices.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#33A7F5]/20 bg-[#33A7F5]/10 text-[#33A7F5]">
                <ReceiptText className="h-7 w-7" />
              </span>
              <h3 className="mt-4 text-lg font-semibold text-white">
                No invoices found
              </h3>
              <p className="mt-1 max-w-sm text-sm text-gray-400">
                {status
                  ? `There are no ${status.toLowerCase()} invoices right now.`
                  : "Invoices will appear here once they are created."}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-white/10 text-xs uppercase tracking-wider text-gray-500">
                  <tr>
                    <th className="px-6 py-4 font-medium">Invoice Number</th>
                    <th className="px-6 py-4 font-medium">Client</th>
                    <th className="px-6 py-4 font-medium">Amount (₦)</th>
                    <th className="px-6 py-4 font-medium">Due Date</th>
                    <th className="px-6 py-4 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {invoices.map((invoice) => {
                    const meta =
                      STATUS_META[invoice.status as InvoiceStatus] ?? {
                        label: invoice.status,
                        badge: "border-white/10 bg-white/5 text-gray-300",
                        dot: "bg-gray-400",
                      };

                    return (
                      <tr
                        key={invoice.id}
                        className="transition-colors hover:bg-white/[0.03]"
                      >
                        <td className="px-6 py-4 font-medium text-white">
                          {invoice.invoiceNumber}
                        </td>
                        <td className="px-6 py-4 text-gray-300">
                          {invoice.clientName}
                        </td>
                        <td className="px-6 py-4 font-semibold text-white">
                          {formatNaira(invoice.amount)}
                        </td>
                        <td className="px-6 py-4 text-gray-400">
                          {formatDate(invoice.dueDate)}
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={cn(
                              "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium",
                              meta.badge
                            )}
                          >
                            <span
                              className={cn("h-1.5 w-1.5 rounded-full", meta.dot)}
                            />
                            {meta.label}
                          </span>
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
    </div>
  );
}
