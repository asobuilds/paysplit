import type { LucideIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import {
  Banknote,
  Check,
  Landmark,
  PiggyBank,
  Users,
  Zap,
} from "lucide-react";

import { PayCycleTable } from "@/components/PayCycleTable";
import { RunPayCycleDialog } from "@/components/RunPayCycleDialog";
import { CashflowChart } from "@/components/CashflowChart";
import { TransfersBillsChart } from "@/components/TransfersBillsChart";
import { GlassCard } from "@/components/ui/GlassCard";
import { cn } from "@/lib/utils";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

interface RuleInput {
  id: string;
  type: "PERCENTAGE" | "FIXED" | "HYBRID";
  value: number;
  destinationName: string;
  priority: number;
}

interface StatCardProps {
  label: string;
  value: string | number;
  detail?: string;
  icon: LucideIcon;
  href?: string;
  valueClassName?: string;
}

function formatOrdinal(day: number): string {
  if (day >= 11 && day <= 13) return `${day}th`;
  switch (day % 10) {
    case 1:
      return `${day}st`;
    case 2:
      return `${day}nd`;
    case 3:
      return `${day}rd`;
    default:
      return `${day}th`;
  }
}

function StatCard({
  label,
  value,
  detail,
  icon: Icon,
  href,
  valueClassName,
}: StatCardProps) {
  const card = (
    <div className="group flex h-full cursor-pointer flex-col justify-between rounded-2xl border border-white/10 bg-[#121212]/95 p-4 backdrop-blur-sm transition-all duration-200 hover:border-white/30">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wider text-gray-400">
            {label}
          </p>
          <p
            title={String(value)}
            className={cn(
              "mt-2 truncate text-xl font-bold leading-tight tracking-tight md:text-2xl",
              valueClassName ?? "text-white"
            )}
          >
            {value}
          </p>
          {detail && (
            <p className="mt-1 truncate text-xs text-gray-500">{detail}</p>
          )}
        </div>
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-gray-400">
          <Icon className="h-4 w-4" />
        </span>
      </div>
    </div>
  );

  if (href) {
    return (
      <Link href={href} className="block h-full">
        {card}
      </Link>
    );
  }

  return card;
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string | string[] }>;
}) {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  const { userId } = session;

  const resolvedSearchParams = await searchParams;
  const rawPage = Array.isArray(resolvedSearchParams?.page)
    ? resolvedSearchParams?.page[0]
    : resolvedSearchParams?.page;
  const parsedPage = Number.parseInt(rawPage ?? "1", 10);
  const currentPage = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  const take = 5;
  const skip = (currentPage - 1) * take;

  // Defensive fetch: if the database is unavailable (e.g. Prisma P2037 — too
  // many connections) we fall back to safe empty values instead of letting a
  // rejected Promise crash the Server Component. Every call is wrapped in
  // `.catch` so the dashboard never returns a 500 to the client.
  const [
    payCyclesRaw,
    chartPayCyclesRaw,
    totalCycleCount,
    routedAggregate,
    rulesRaw,
    goalCount,
    ruleCount,
    user,
  ] = await Promise.all([
    prisma.payCycle
      .findMany({
        where: { userId },
        include: { splits: { include: { rule: true } } },
        orderBy: { createdAt: "desc" },
        skip,
        take,
      })
      .catch(() => []),
    prisma.payCycle
      .findMany({
        where: { userId },
        select: { createdAt: true, grossAmount: true },
        orderBy: { createdAt: "desc" },
        take: 30,
      })
      .catch(() => []),
    prisma.payCycle.count({ where: { userId } }).catch(() => 0),
    prisma.payCycle
      .aggregate({
        where: { userId, status: "COMPLETED" },
        _sum: { grossAmount: true },
      })
      .catch(() => ({ _sum: { grossAmount: null } })),
    prisma.rule
      .findMany({
        where: { userId, active: true },
        orderBy: [{ priority: "asc" }, { createdAt: "asc" }],
      })
      .catch(() => []),
    prisma.goal.count({ where: { userId } }).catch(() => 0),
    prisma.rule.count({ where: { userId } }).catch(() => 0),
    prisma.user
      .findUnique({
        where: { id: userId },
        select: {
          name: true,
          avatarUrl: true,
          kycStatus: true,
          collectionAccountNumber: true,
          expectedSalaryDate: true,
        },
      })
      .catch(() => null),
  ]);

  const payCycles = payCyclesRaw ?? [];
  const chartPayCycles = chartPayCyclesRaw ?? [];
  const rules = rulesRaw ?? [];

  // If the user record is unavailable (null fetch or DB failure), bounce back
  // to login rather than rendering a broken dashboard.
  if (!user) {
    redirect("/login");
  }

  const totalCycleCountSafe = totalCycleCount ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalCycleCountSafe / take));

  // Strictly serialize every server value before it can reach a Client
  // Component. JSON round-tripping strips raw Prisma Date objects (and any
  // other non-serializable values) that would otherwise crash React with
  // error #441.
  const serializedUser = JSON.parse(JSON.stringify(user));
  const serializedRules = JSON.parse(JSON.stringify(rules));
  const serializedCycles = JSON.parse(JSON.stringify(payCycles));

  // Only pass primitive values to the avatar rendering logic.
  const userName: string = serializedUser?.name ?? "";
  const kycStatus: string = serializedUser?.kycStatus ?? "UNVERIFIED";
  const isKycVerified = kycStatus === "VERIFIED";
  const collectionAccountNumber: string =
    serializedUser?.collectionAccountNumber ?? "";
  const expectedSalaryDate: number | null =
    serializedUser?.expectedSalaryDate ?? null;
  const nextSalaryLabel =
    typeof expectedSalaryDate === "number" &&
    expectedSalaryDate >= 1 &&
    expectedSalaryDate <= 31
      ? formatOrdinal(expectedSalaryDate)
      : null;

  const setupSteps = [
    { label: "Complete KYC", done: isKycVerified },
    { label: "Create Wallet", done: (goalCount ?? 0) > 0 },
    { label: "Add Split Rules", done: (ruleCount ?? 0) > 0 },
    { label: "Configure Salary Partitions", done: nextSalaryLabel !== null },
  ];
  const completedSteps = setupSteps.filter((step) => step.done).length;
  const showSetupChecklist = !isKycVerified || (ruleCount ?? 0) === 0;

  // Stats reflect the FULL history, not just the current page. Defensive
  // access so a partial/failed aggregate can never produce `NaN`.
  const totalRouted = (routedAggregate?._sum?.grossAmount as number | null | undefined) ?? 0;
  const beneficiaryCount = ruleCount ?? 0;
  const activeRulesCount = serializedRules.length;

  const stats: StatCardProps[] = [
    {
      label: "Salary Info",
      value: `₦${(totalRouted / 100).toLocaleString("en-NG")}`,
      detail: nextSalaryLabel
        ? `Next payday: ${nextSalaryLabel}`
        : "Next payday: not set",
      icon: Banknote,
      href: "/transactions",
      valueClassName: "text-emerald-400",
    },
    {
      label: "Payroll Source",
      value: "HePaid Sandbox",
      detail: collectionAccountNumber
        ? `Acct ${collectionAccountNumber}`
        : "Salary provider",
      icon: Landmark,
      href: "/me",
    },
    {
      label: "Savings Pocket",
      value: goalCount ?? 0,
      detail: "Savings vaults",
      icon: PiggyBank,
      href: "/savings",
      valueClassName: "text-cyan-400",
    },
    {
      label: "Beneficiary",
      value: beneficiaryCount,
      detail: "Beneficiaries",
      icon: Users,
      href: "/beneficiaries",
    },
    {
      label: "Split Strategy",
      value: activeRulesCount,
      detail: "Active rules",
      icon: Zap,
      href: "/rules",
      valueClassName: "text-[#33A7F5]",
    },
  ];

  const rulesInput: RuleInput[] = (Array.isArray(serializedRules) ? serializedRules : []).map((rule) => ({
    id: rule.id,
    type: rule.type as "PERCENTAGE" | "FIXED" | "HYBRID",
    value: rule.value,
    destinationName: rule.destinationName,
    priority: rule.priority,
  }));

  // Build chart data from the RAW Prisma records, ordered oldest -> newest so
  // the area chart reads left to right. Amounts are converted from kobo to
  // Naira at this boundary so the client only ever receives display values.
  const serializedChartData = JSON.parse(
    JSON.stringify(
      (Array.isArray(chartPayCycles) ? chartPayCycles : [])
        .slice()
        .reverse()
        .map(
          (cycle: { createdAt: Date | string; grossAmount: number }) => ({
            date: new Date(cycle.createdAt).toLocaleDateString("en-NG", {
              month: "short",
              day: "numeric",
            }),
            amount: cycle.grossAmount / 100,
          })
        )
    )
  );

  const serializedPayCyclesMapped = (Array.isArray(serializedCycles) ? serializedCycles : []).map((cycle: {
    id: string;
    grossAmount: number;
    status: string;
    createdAt: string | Date;
    splits: {
      id: string;
      amount: number;
      status: string;
      paystackReference: string | null;
      createdAt: string | Date;
      rule: { destinationName: string } | null;
    }[];
  }) => ({
    id: cycle.id,
    grossAmount: cycle.grossAmount,
    status: cycle.status,
    createdAt: cycle.createdAt instanceof Date ? cycle.createdAt.toISOString() : String(cycle.createdAt),
    splits: (Array.isArray(cycle.splits) ? cycle.splits : []).map((split) => ({
      id: split.id,
      amount: split.amount,
      status: split.status,
      paystackReference: split.paystackReference,
      createdAt: split.createdAt instanceof Date ? split.createdAt.toISOString() : String(split.createdAt),
      rule: split.rule
        ? { destinationName: split.rule.destinationName }
        : null,
    })),
  }));

  // Strictly round-trip the remaining client props so they can only contain
  // plain primitives before crossing the Server -> Client boundary.
  const serializedPayCycles = JSON.parse(
    JSON.stringify(serializedPayCyclesMapped)
  );
  const serializedRulesInput = JSON.parse(JSON.stringify(rulesInput));

  return (
    <div className="relative w-full min-h-[calc(100vh-80px)] p-4 md:p-8">
      <Image
        src="/images/desk-calculator.jpg"
        fill
        className="object-cover object-center z-0 opacity-100"
        alt="Background"
        priority
      />
      <div className="absolute inset-0 bg-black/10 z-0" />
      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-col gap-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white md:text-3xl">
              Dashboard
            </h1>
            <p className="mt-1 text-sm text-gray-400">
              Welcome back{userName ? `, ${userName}` : ""}.
            </p>
          </div>
          <RunPayCycleDialog
            rules={JSON.parse(JSON.stringify(serializedRulesInput))}
            kycStatus={kycStatus}
          />
        </div>

        {showSetupChecklist && (
          <GlassCard className="border-white/5 bg-[#121212]/95 p-4 backdrop-blur-sm md:p-6">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-base font-semibold text-white">
                Setup Checklist
              </h2>
              <span className="text-xs font-medium text-gray-400">
                {completedSteps}/{setupSteps.length} complete
              </span>
            </div>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {setupSteps.map((step) => (
                <li
                  key={step.label}
                  className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#181818] px-3 py-2.5 text-sm"
                >
                  <span
                    className={cn(
                      "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border",
                      step.done
                        ? "border-emerald-400/40 bg-emerald-400/20 text-emerald-400"
                        : "border-white/15 bg-white/5 text-gray-500"
                    )}
                  >
                    {step.done ? (
                      <Check className="h-3 w-3" />
                    ) : (
                      <span className="h-1.5 w-1.5 rounded-full bg-current" />
                    )}
                  </span>
                  <span
                    className={step.done ? "text-gray-200" : "text-gray-400"}
                  >
                    {step.label}
                  </span>
                </li>
              ))}
            </ul>
            {!isKycVerified && (
              <div
                role="alert"
                className="mt-4 flex flex-col gap-3 rounded-xl border border-amber-400/30 bg-amber-400/10 p-4 text-amber-200 sm:flex-row sm:items-center sm:justify-between"
              >
                <p className="text-sm font-medium">
                  You must complete KYC to execute payouts.
                </p>
                <Link
                  href="/kyc"
                  className="inline-flex shrink-0 items-center justify-center rounded-lg bg-amber-400 px-4 py-2 text-sm font-semibold text-black transition-colors hover:bg-amber-300"
                >
                  Verify Now
                </Link>
              </div>
            )}
          </GlassCard>
        )}

        <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
          {stats.map((stat) => (
            <StatCard key={stat.label} {...stat} />
          ))}
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="flex h-[350px] flex-col [&>div]:flex-1 [&>div]:bg-[#121212]/95 [&>div]:p-4 [&>div]:backdrop-blur-sm">
            <CashflowChart
              data={JSON.parse(JSON.stringify(serializedChartData))}
            />
          </div>
          <div className="flex h-[350px] flex-col [&>div]:flex-1 [&>div]:bg-[#121212]/95 [&>div]:p-4 [&>div]:backdrop-blur-sm">
            <TransfersBillsChart />
          </div>
        </div>

        <div className="[&>div]:bg-[#121212]/95 [&>div]:backdrop-blur-sm">
          <PayCycleTable
            payCycles={JSON.parse(JSON.stringify(serializedPayCycles))}
            currentPage={currentPage}
            totalPages={totalPages}
          />
        </div>
      </div>
    </div>
  );
}
