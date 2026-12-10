import Image from "next/image";
import Link from "next/link";
import {
  CalendarClock,
  PiggyBank,
  Target,
  TrendingUp,
} from "lucide-react";

import { ContributeControl } from "@/components/ContributeControl";
import { CreateGoalModal } from "@/components/CreateGoalModal";
import { SavingsGoalActions } from "@/components/SavingsGoalActions";
import {
  Reveal,
  Stagger,
  StaggerItem,
} from "@/components/motion/Reveal";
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
    <div className="group relative h-full flex flex-col justify-between bg-[#121215] border border-white/10 rounded-2xl p-6 transition-all duration-300 hover:scale-[1.02] hover:shadow-[0_0_20px_rgba(16,185,129,0.1)] hover:border-emerald-500/30">
      <Link
        href={`/savings/${goal.id}`}
        aria-label={`View savings goal ${goal.name}`}
        className="absolute inset-0 z-10 rounded-2xl"
      />

      <div>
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
          <div className="relative z-20 flex shrink-0 items-center gap-2">
            <span
              className={cn(
                "rounded-full border px-2.5 py-1 text-xs font-medium",
                funded
                  ? "border-emerald-400/20 bg-emerald-400/10 text-emerald-300"
                  : "border-white/10 bg-white/5 text-white"
              )}
            >
              {pct}%
            </span>
            <SavingsGoalActions goalId={goal.id} />
          </div>
        </div>

        <div className="mt-4">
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
            <span className="font-semibold text-emerald-300">{money(goal.currentAmount)}</span>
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
      </div>

      <div className="relative z-20 mt-4 border-t border-white/10 pt-4">
        <ContributeControl
          goalId={goal.id}
          goalName={goal.name}
          currentAmount={goal.currentAmount}
          targetAmount={goal.targetAmount}
        />
      </div>
    </div>
  );
}

export default async function SavingsPage() {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  const { userId } = session;

  const goals = await prisma.goal
    .findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    })
    .catch(() => []);

  const totalSaved = goals.reduce(
    (sum, goal) => sum + goal.currentAmount,
    0
  );

  return (
    <div className="relative overflow-hidden flex flex-col min-h-screen w-full pb-32 bg-[#09090b]">
      <Image src="/images/lagos-market.jpg" fill className="object-cover object-center z-0 opacity-80" alt="Lagos Market Background" priority />
      <div className="absolute inset-0 bg-black/30 z-0" />
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#09090b] via-[#09090b]/80 to-transparent z-0 pointer-events-none" />

      <div className="relative z-10 w-full max-w-7xl mx-auto flex flex-col flex-grow px-4 md:px-8 pt-12 pb-24">
        <Reveal>
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 relative z-10 max-w-3xl rounded-3xl border border-white/10 bg-black/40 p-6 md:p-8 mb-8 backdrop-blur-md">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="flex items-center gap-2 text-sm font-medium text-emerald-300">
                  <TrendingUp className="h-4 w-4" />
                  Savings
                </p>
                <h1 className="mt-2 bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-3xl font-bold tracking-tight text-transparent md:text-5xl">
                  Fuel Your Ambition
                </h1>
                <p className="mt-2 max-w-lg text-gray-300">
                  The market is loud, but your future deserves a quiet space to
                  grow. Set your targets, automate your contributions, and let the
                  system build your legacy.
                </p>
              </div>
              <CreateGoalModal />
            </div>
          </div>
        </Reveal>

        {goals.length === 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 gap-y-24 gap-x-6 mt-4">
            <div className="bg-[#121215] border border-white/10 rounded-2xl p-12 h-full flex flex-col justify-between md:col-span-2 lg:col-span-3">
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
            </div>
          </div>
        ) : (
          <>
            <Stagger className="grid grid-cols-1 md:grid-cols-3 gap-6 gap-y-24 mb-24 mt-4">
              {goals.map((goal) => (
                <StaggerItem key={goal.id} className="h-full">
                  <GoalCard goal={goal} />
                </StaggerItem>
              ))}
            </Stagger>

            <Reveal delay={0.1}>
              <p className="mt-8 text-center text-xs text-gray-500">
                Total saved across {goals.length}{" "}
                {goals.length === 1 ? "goal" : "goals"}:{" "}
                <span className="font-semibold text-emerald-400">
                  {money(totalSaved)}
                </span>
              </p>
            </Reveal>
          </>
        )}
      </div>
    </div>
  );
}
