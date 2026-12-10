import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, Pencil } from "lucide-react";

import { GlassCard } from "@/components/ui/GlassCard";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ id: string }> };

function formatNaira(kobo: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
  }).format(kobo / 100);
}

function describeValue(type: string, value: number) {
  if (type === "PERCENTAGE") return `${value / 100}% of salary`;
  return formatNaira(value);
}

export default async function RuleDetailPage({ params }: PageProps) {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  const { id } = await params;

  const rule = await prisma.rule
    .findFirst({
      where: { id, userId: session.userId },
    })
    .catch(() => null);

  if (!rule) {
    notFound();
  }

  const rows = [
    { label: "Rule Name", value: rule.destinationName },
    { label: "Type", value: rule.type },
    { label: "Amount / Percentage", value: describeValue(rule.type, rule.value) },
    { label: "Destination Bank", value: rule.destinationBank },
    { label: "Destination Account", value: rule.destinationAccount },
    { label: "Priority", value: String(rule.priority) },
    { label: "Status", value: rule.active ? "Active" : "Inactive" },
    {
      label: "Created",
      value: new Date(rule.createdAt).toLocaleDateString("en-NG", {
        year: "numeric",
        month: "short",
        day: "numeric",
      }),
    },
  ];

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-16 md:px-8">
      <Link
        href="/rules"
        className="inline-flex items-center gap-2 text-sm font-medium text-gray-400 transition-colors hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Rules
      </Link>

      <GlassCard className="mt-6 p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-sm font-medium text-purple-300">Rule details</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-white">
              {rule.destinationName}
            </h1>
            <p className="mt-2 text-sm text-gray-400">
              {describeValue(rule.type, rule.value)}
            </p>
          </div>
          <Link
            href={`/rules/${rule.id}/edit`}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-purple-600 to-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-[0_0_24px_rgba(130,81,238,0.4)] transition-all hover:from-purple-500 hover:to-indigo-500"
          >
            <Pencil className="h-4 w-4" />
            Edit Rule
          </Link>
        </div>

        <dl className="mt-8 grid gap-6 sm:grid-cols-2">
          {rows.map((row) => (
            <div key={row.label}>
              <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">
                {row.label}
              </dt>
              <dd className="mt-1 break-words text-sm text-white">
                {row.value}
              </dd>
            </div>
          ))}
        </dl>

        <div className="mt-8 border-t border-white/10 pt-6">
          <Link
            href="/rules"
            className="inline-flex items-center gap-2 text-sm font-medium text-gray-400 transition-colors hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Rules
          </Link>
        </div>
      </GlassCard>
    </div>
  );
}
