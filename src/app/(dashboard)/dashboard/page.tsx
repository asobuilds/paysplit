import type { LucideIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Sparkles, TrendingUp, Wallet, Zap, ExternalLink, Check } from "lucide-react";

import { PayCycleTable } from "@/components/PayCycleTable";
import { SimulatePayCycleForm } from "@/components/SimulatePayCycleForm";
import { CashflowChart } from "@/components/CashflowChart";
import { calculateSplits } from "@/lib/split-engine";
import {
  Reveal,
  Stagger,
  StaggerItem,
} from "@/components/motion/Reveal";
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

interface SimulatePayCycleFormProps {
  rules: RuleInput[];
}

interface StatCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  accent: string;
  href?: string;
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

function StatCard({ label, value, icon: Icon, accent, href }: StatCardProps) {
  const cardClasses = "cursor-pointer transition-all duration-300 hover:scale-[1.02] hover:bg-white/[0.05] hover:border-white/20 group";
  
  const CardContent = (
    <GlassCard className="h-full p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md">
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm font-medium text-gray-400">{label}</p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-white">
            {value}
          </p>
        </div>
        <span
          className={cn(
            "flex h-12 w-12 items-center justify-center rounded-xl border",
            accent
          )}
        >
          <Icon className="h-6 w-6" />
        </span>
      </div>
      <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity text-white/50">
        <ExternalLink className="h-4 w-4" />
      </div>
    </GlassCard>
  );

  if (href) {
    return (
      <Link href={href} className="block">
        {CardContent}
      </Link>
    );
  }

  return CardContent;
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
  const userAvatar: string = serializedUser?.avatarUrl ?? "";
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
    { label: "Account Created", done: true },
    { label: "KYC Verified", done: isKycVerified },
    { label: "Wallet Created", done: (goalCount ?? 0) > 0 },
    { label: "Split Rule Created", done: (ruleCount ?? 0) > 0 },
  ];
  const completedSteps = setupSteps.filter((step) => step.done).length;

  // Stats reflect the FULL history, not just the current page. Defensive
  // access so a partial/failed aggregate can never produce `NaN`.
  const totalCycles = totalCycleCountSafe;
  const totalRouted = (routedAggregate?._sum?.grossAmount as number | null | undefined) ?? 0;

  const stats: StatCardProps[] = [
    {
      label: "Total Cycles",
      value: totalCycles,
      icon: Wallet,
      accent: "border-blue-400/20 bg-blue-400/10 text-blue-300",
      href: "/dashboard#history",
    },
    {
      label: "Total Routed",
      value: `₦${(totalRouted / 100).toLocaleString("en-NG")}`,
      icon: TrendingUp,
      accent: "border-emerald-400/20 bg-emerald-400/10 text-emerald-300",
      href: "/dashboard#history",
    },
    {
      label: "Active Rules",
      value: serializedRules.length,
      icon: Sparkles,
      accent: "border-purple-400/20 bg-purple-400/10 text-purple-300",
      href: "/rules",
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
    <div className="flex flex-col w-full min-h-screen">
      {/* 1 + 2. Hero + Stat Cards with scoped background image and gradient fade */}
      <div className="relative isolate overflow-hidden w-full py-6 md:py-8 pb-12">
        <Image
          src="/images/desk-calculator.jpg"
          fill
          className="object-cover object-center z-0 opacity-100"
          alt="Background"
          priority
        />
        <div className="absolute inset-0 bg-black/10 z-0" />
        <div className="absolute bottom-0 left-0 right-0 h-48 bg-gradient-to-t from-[#09090b] to-transparent z-0 pointer-events-none" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 md:px-8 pt-4 pb-0">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
            {/* Left column: greeting + headline */}
            <Reveal>
              <div className="relative flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3 md:gap-4 mb-4">
                    {userAvatar ? (
                      <img
                        src={userAvatar}
                        alt={userName || "User"}
                        className="h-20 w-20 md:h-24 md:w-24 rounded-full object-cover border-2 border-white/20 shadow-lg"
                      />
                    ) : (
                      <span className="flex h-20 w-20 md:h-24 md:w-24 items-center justify-center rounded-full border-2 border-white/20 bg-emerald-400/10 shadow-lg text-3xl font-bold text-emerald-300">
                        {(userName || "U")[0]?.toUpperCase()}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1.5 text-xs md:text-sm font-medium text-emerald-300">
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                      Welcome back{userName ? `, ${userName}` : ""}
                    </span>
                  </div>

                  <h1 className="max-w-2xl bg-gradient-to-r from-emerald-400 to-purple-500 bg-clip-text text-3xl font-bold tracking-tight text-transparent md:text-5xl">
                    PaySplit. Your salary, on autopilot.
                  </h1>
                  <div className="flex flex-wrap items-center gap-3 mt-6">
                    <span className="animate-in fade-in slide-in-from-bottom-4 duration-700 delay-100 bg-[#121215]/80 backdrop-blur-md border border-emerald-500/30 text-emerald-400 font-semibold px-4 py-2 rounded-full shadow-lg text-sm md:text-base">
                      Automate.
                    </span>
                    <span className="animate-in fade-in slide-in-from-bottom-4 duration-700 delay-300 bg-[#121215]/80 backdrop-blur-md border border-cyan-500/30 text-cyan-400 font-semibold px-4 py-2 rounded-full shadow-lg text-sm md:text-base">
                      Route.
                    </span>
                    <span className="animate-in fade-in slide-in-from-bottom-4 duration-700 delay-500 bg-[#121215]/80 backdrop-blur-md border border-purple-500/30 text-purple-400 font-semibold px-4 py-2 rounded-full shadow-lg text-sm md:text-base">
                      Grow.
                    </span>
                  </div>
                  {nextSalaryLabel && (
                    <p className="mt-4 text-sm font-medium text-emerald-300">
                      Next expected salary:{" "}
                      <span className="font-semibold">{nextSalaryLabel}</span>
                    </p>
                  )}
                </div>
              </div>
            </Reveal>

            {/* Right column: cashflow analytics */}
            <Reveal delay={0.05} className="w-full">
              <CashflowChart data={JSON.parse(JSON.stringify(serializedChartData))} />
            </Reveal>
          </div>

          <Stagger className="mt-8 md:mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {stats.map((stat) => (
              <StaggerItem key={stat.label} className="h-full">
                <StatCard {...stat} />
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </div>

      {/* 3. Form section: solid dark */}
      <div className="relative z-10 w-full bg-[#09090b] py-24 px-4 md:px-8">
        <div className="max-w-2xl mx-auto">
          <GlassCard className="mb-6 rounded-2xl border border-white/10 bg-white/5 p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-semibold text-white">
                Setup Checklist
              </h2>
              <span className="text-xs font-medium text-gray-400">
                {completedSteps}/{setupSteps.length} complete
              </span>
            </div>
            <ul className="space-y-3">
              {setupSteps.map((step) => (
                <li key={step.label} className="flex items-center gap-3 text-sm">
                  <span
                    className={cn(
                      "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border",
                      step.done
                        ? "border-emerald-400/40 bg-emerald-400/20 text-emerald-300"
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
          </GlassCard>
          {!isKycVerified && (
            <div
              role="alert"
              className="mb-6 flex flex-col gap-3 rounded-xl border border-amber-400/30 bg-amber-400/10 p-4 text-amber-200 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-400/20 text-amber-300">
                  !
                </span>
                <p className="text-sm font-medium">
                  You must complete KYC to execute payouts.
                </p>
              </div>
              <Link
                href="/kyc"
                className="inline-flex shrink-0 items-center justify-center rounded-lg bg-amber-400 px-4 py-2 text-sm font-semibold text-black transition-colors hover:bg-amber-300"
              >
                Verify Now
              </Link>
            </div>
          )}
          {isKycVerified && collectionAccountNumber && (
            <div className="mb-6 flex flex-col gap-2 rounded-xl border border-emerald-400/30 bg-emerald-400/10 p-4 text-emerald-200 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm font-medium">
                Your Collection Account:{" "}
                <span className="font-mono font-semibold text-emerald-300">
                  {collectionAccountNumber}
                </span>
              </p>
              <span className="inline-flex items-center gap-2 self-start rounded-full bg-emerald-400/20 px-3 py-1 text-xs font-semibold text-emerald-300 sm:self-auto">
                KYC Verified
              </span>
            </div>
          )}
          <Reveal delay={0.1}>
            <SimulatePayCycleForm
              rules={JSON.parse(JSON.stringify(serializedRulesInput))}
              kycStatus={kycStatus}
            />
          </Reveal>
        </div>
      </div>

      {/* 4. History + footer: slightly lighter dark, layered with a top border */}
      <div className="relative z-10 w-full bg-[#111115] border-t border-white/5 py-24 px-4 md:px-8">
        <div className="max-w-7xl mx-auto flex flex-col gap-12">
          <Reveal delay={0.15}>
            <PayCycleTable
              payCycles={JSON.parse(JSON.stringify(serializedPayCycles))}
              currentPage={currentPage}
              totalPages={totalPages}
            />
          </Reveal>

          <div className="flex items-center justify-center gap-2 pt-2 text-center text-xs text-gray-500">
            <Zap className="h-3.5 w-3.5 text-emerald-400/70" />
            Every payday, PaySplit executes your rules atomically via Paystack.
          </div>
        </div>
      </div>
    </div>
  );
}
