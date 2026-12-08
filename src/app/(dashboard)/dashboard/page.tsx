import type { LucideIcon } from "lucide-react";
import { Sparkles, TrendingUp, Wallet, Zap } from "lucide-react";

import { PayCycleTable } from "@/components/PayCycleTable";
import { SimulatePayCycleForm } from "@/components/SimulatePayCycleForm";
import {
  Reveal,
  Stagger,
  StaggerItem,
} from "@/components/motion/Reveal";
import { GlassCard } from "@/components/ui/GlassCard";
import { cn } from "@/lib/utils";
import { prisma, withRetry } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

interface StatCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  accent: string;
}

function StatCard({ label, value, icon: Icon, accent }: StatCardProps) {
  return (
    <GlassCard className="h-full p-6">
      <div className="flex items-start justify-between">
        <div>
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
    </GlassCard>
  );
}

export default async function DashboardPage() {
  const userId = await getSession();

  if (!userId) {
    redirect("/login");
  }

  const [payCycles, activeRules] = await Promise.all([
    withRetry(() =>
      prisma.payCycle.findMany({
        where: { userId },
        include: { splits: { include: { rule: true } } },
        orderBy: { createdAt: "desc" },
      })
    ),
    withRetry(() =>
      prisma.rule.count({ where: { userId, active: true } })
    ),
  ]);

  const totalCycles = payCycles.length;
  const totalRouted = payCycles
    .filter((cycle: { status: string }) => cycle.status === "COMPLETED")
    .reduce(
      (sum: number, cycle: { grossAmount: number }) => sum + cycle.grossAmount,
      0
    );

  const stats: StatCardProps[] = [
    {
      label: "Total Cycles",
      value: totalCycles,
      icon: Wallet,
      accent: "border-blue-400/20 bg-blue-400/10 text-blue-300",
    },
    {
      label: "Total Routed",
      value: `₦${(totalRouted / 100).toLocaleString("en-NG")}`,
      icon: TrendingUp,
      accent: "border-emerald-400/20 bg-emerald-400/10 text-emerald-300",
    },
    {
      label: "Active Rules",
      value: activeRules,
      icon: Sparkles,
      accent: "border-purple-400/20 bg-purple-400/10 text-purple-300",
    },
  ];

  return (
    <div className="space-y-10">
      <Reveal>
        <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-white/[0.08] via-white/[0.03] to-transparent p-8 shadow-[0_20px_60px_-20px_rgba(0,0,0,0.7)] backdrop-blur-xl sm:p-12">
          <div
            aria-hidden
            className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-emerald-500/20 blur-3xl"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-purple-600/20 blur-3xl"
          />

          <div className="relative">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-xs font-medium text-emerald-300">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
              Autopilot active
            </span>

            <h1 className="mt-5 max-w-2xl bg-gradient-to-r from-emerald-400 to-purple-500 bg-clip-text text-5xl font-bold tracking-tight text-transparent sm:text-5xl">
              PaySplit. Your salary, on autopilot.
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-gray-400">
              Route funds to savings, family, and investments automatically every
              payday.
            </p>
          </div>
        </section>
      </Reveal>

      <Stagger className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {stats.map((stat) => (
          <StaggerItem key={stat.label} className="h-full">
            <StatCard {...stat} />
          </StaggerItem>
        ))}
      </Stagger>

      <div className="mt-8 text-center">
        <button
          className="bg-gradient-to-r from-emerald-500 to-emerald-400 text-black font-bold shadow-[0_0_20px_rgba(16,185,129,0.4)] hover:scale-[1.02] transition-transform px-8 py-3 rounded-full text-lg"
        >
          Execute Pay Cycle
        </button>
      </div>

      <Reveal delay={0.1}>
        <SimulatePayCycleForm />
      </Reveal>

      <Reveal delay={0.15}>
        <PayCycleTable payCycles={payCycles} />
      </Reveal>

      <p className="flex items-center justify-center gap-2 pt-2 text-center text-xs text-gray-500">
        <Zap className="h-3.5 w-3.5 text-emerald-400/70" />
        Every payday, PaySplit executes your rules atomically via Paystack.
      </p>
    </div>
  );
}