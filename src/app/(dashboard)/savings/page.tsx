import {
  CalendarClock,
  PiggyBank,
  Target,
  TrendingUp,
} from "lucide-react";

import { ContributeControl } from "@/components/ContributeControl";
import { CreateGoalModal } from "@/components/CreateGoalModal";
import {
  Reveal,
  Stagger,
  StaggerItem,
} from "@/components/motion/Reveal";
import { GlassCard } from "@/components/ui/GlassCard";
import { cn } from "@/lib/utils";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

const naira = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  maximumFractionDigits: 0,
});

function money(kobo: number) {
  return naira.format(kobo / 100);
}

function daysUntil(date: Date | string) {
  const diff = new Date(date).getTime() - Date.now();
  return Math.ceil(diff / 86_400_000);
}

function GoalCard({
  goal,
}: {
  goal: {
    id: string;
    name: string;
    targetAmount: number;
    currentAmount: number;
    targetDate: Date | string;
  };
}) {
  const pct =
    goal.targetAmount > 0
      ? Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100))
      : 0;
  const funded = goal.currentAmount >= goal.targetAmount;
  const days = daysUntil(goal.targetDate);
  const overdue = !funded && days < 0;

  return (
    <GlassCard className="flex h-full flex-col p-6">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-emerald-400/20 bg-emerald-400/10 text-emerald-300">
            <PiggyBank className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <h3 className="truncate text-lg font-semibold text-white">
              {goal.name}
            </h3>
            <p
              className={cn(
                "text-xs",
                funded
                  ? "text-emerald-400"
                  : overdue
                    ? "text-red-400"
                    : "text-gray-500"
              )}
            >
              {funded
                ? "Fully funded"
                : overdue
                  ? `${Math.abs(days)} day(s) overdue`
                  : `${days} day(s) to go`}
            </p>
          </div>
        </div>
        <span
          className={cn(
            "shrink-0 rounded-full border px-2.5 py-1 text-xs font-medium",
            funded
              ? "border-emerald-400/20 bg-emerald-400/10 text-emerald-300"
              : "border-white/10 bg-white/5 text-gray-300"
          )}
        >
          {pct}%
        </span>
      </div>

      <div className="mt-5">
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className={cn(
              "h-full rounded-full transition-all duration-500",
              funded
                ? "bg-gradient-to-r from-emerald-500 to-teal-400"
                : "bg-gradient-to-r from-purple-500 to-indigo-400"
            )}
            style={{ width: `${pct}%` }}
          />
        </div>
        <div className="mt-3 flex items-center justify-between text-sm">
          <span className="text-white">{money(goal.currentAmount)}</span>
          <span className="text-gray-500">of {money(goal.targetAmount)}</span>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-4 text-xs text-gray-500">
        <span className="inline-flex items-center gap-1.5">
          <CalendarClock className="h-3.5 w-3.5" />
          {new Date(goal.targetDate).toLocaleDateString("en-NG", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          })}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Target className="h-3.5 w-3.5" />
          {money(goal.targetAmount - goal.currentAmount)} to go
        </span>
      </div>

      <div className="mt-5 border-t border-white/10 pt-4">
        <ContributeControl
          goalId={goal.id}
          goalName={goal.name}
          currentAmount={goal.currentAmount}
          targetAmount={goal.targetAmount}
        />
      </div>
    </GlassCard>
  );
}

export default async function SavingsPage() {
  const userId = await getSession();

  if (!userId) {
    redirect("/login");
  }

  const goals = await prisma.goal.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });

  const totalSaved = goals.reduce(
    (sum, goal) => sum + goal.currentAmount,
    0
  );

  return (
    <div className="space-y-8">
      <Reveal className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="flex items-center gap-2 text-sm font-medium text-emerald-300">
            <TrendingUp className="h-4 w-4" />
            Savings
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Savings Goals
          </h1>
          <p className="mt-2 max-w-lg text-gray-400">
            Set a target, watch it fill up over time, and contribute whenever
            you&apos;re ready.
          </p>
        </div>
        <CreateGoalModal />
      </Reveal>

      <Reveal delay={0.05}>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {goals.length === 0 ? (
            <GlassCard className="col-span-full p-12">
              <div className="mx-auto flex max-w-sm flex-col items-center gap-3 text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-400/20 bg-emerald-400/10 text-emerald-300">
                  <PiggyBank className="h-7 w-7" />
                </span>
                <h2 className="text-xl font-semibold text-white">
                  No goals yet
                </h2>
                <p className="text-sm text-gray-400">
                  Create your first savings goal to start putting your money to
                  work.
                </p>
              </div>
            </GlassCard>
          ) : (
            <Stagger className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {goals.map((goal) => (
                <StaggerItem key={goal.id} className="h-full">
                  <GoalCard goal={goal} />
                </StaggerItem>
              ))}
            </Stagger>
          )}
        </div>
      </Reveal>

      {goals.length > 0 && (
        <Reveal delay={0.1}>
          <p className="text-center text-xs text-gray-500">
            Total saved across {goals.length}{" "}
            {goals.length === 1 ? "goal" : "goals"}:{" "}
            <span className="font-semibold text-emerald-400">
              {money(totalSaved)}
            </span>
          </p>
        </Reveal>
      )}
    </div>
  );
}