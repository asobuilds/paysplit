import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, CalendarClock, PiggyBank, Target } from "lucide-react";

import { ContributeControl } from "@/components/ContributeControl";
import { EditGoalForm } from "@/components/EditGoalForm";
import { SavingsGoalActions } from "@/components/SavingsGoalActions";
import { GlassCard } from "@/components/ui/GlassCard";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ id: string }> };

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

export default async function SavingsGoalDetailPage({ params }: PageProps) {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  const { id } = await params;

  const goal = await prisma.goal
    .findFirst({
      where: { id, userId: session.userId },
    })
    .catch(() => null);

  if (!goal) {
    notFound();
  }

  const pct =
    goal.targetAmount > 0
      ? Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100))
      : 0;
  const funded = goal.currentAmount >= goal.targetAmount;
  const days = daysUntil(goal.targetDate);
  const overdue = !funded && days < 0;

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-16 md:px-8">
      <Link
        href="/savings"
        className="inline-flex items-center gap-2 text-sm font-medium text-gray-400 transition-colors hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Wallets
      </Link>

      <GlassCard className="mt-6 p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-emerald-400/20 bg-emerald-400/10 text-emerald-300">
              <PiggyBank className="h-6 w-6" />
            </span>
            <div className="min-w-0">
              <h1 className="truncate text-3xl font-bold tracking-tight text-white">
                {goal.name}
              </h1>
              <p
                className={cn(
                  "mt-1 text-sm",
                  funded
                    ? "text-emerald-400"
                    : overdue
                      ? "text-red-400"
                      : "text-gray-400"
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
          <div className="relative z-20 self-end sm:self-start">
            <SavingsGoalActions goalId={goal.id} />
          </div>
        </div>

        <div className="mt-8">
          <div className="flex items-center justify-between text-sm">
            <span className="text-white">{money(goal.currentAmount)}</span>
            <span className="text-gray-500">of {money(goal.targetAmount)}</span>
          </div>
          <div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-white/10">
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
          <div className="mt-3 flex items-center justify-between text-xs text-gray-500">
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
              {money(goal.targetAmount - goal.currentAmount)} to go ({pct}%)
            </span>
          </div>
        </div>

        <div className="mt-8 border-t border-white/10 pt-4">
          <ContributeControl
            goalId={goal.id}
            goalName={goal.name}
            currentAmount={goal.currentAmount}
            targetAmount={goal.targetAmount}
          />
        </div>
      </GlassCard>

      <GlassCard className="mt-6 p-8">
        <h2 className="text-xl font-semibold text-white">Edit Wallet</h2>
        <p className="mt-1 text-sm text-gray-400">
          Update the name, target amount, or deadline for this goal.
        </p>
        <div className="mt-6">
          <EditGoalForm
            goal={{
              id: goal.id,
              name: goal.name,
              targetAmount: goal.targetAmount,
              currentAmount: goal.currentAmount,
              targetDate: new Date(goal.targetDate).toISOString(),
            }}
          />
        </div>
      </GlassCard>
    </div>
  );
}
