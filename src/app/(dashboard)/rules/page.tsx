import {
  Banknote,
  Percent,
  Sparkles,
  Target,
} from "lucide-react";

import { CreateRuleModal } from "@/components/CreateRuleModal";
import { DeleteRuleButton } from "@/components/DeleteRuleButton";
import {
  Reveal,
  Stagger,
  StaggerItem,
} from "@/components/motion/Reveal";
import { GlassCard } from "@/components/ui/GlassCard";

export const dynamic = "force-dynamic";

type RuleType = "PERCENTAGE" | "FIXED" | "HYBRID";

interface Rule {
  id: string;
  type: RuleType;
  value: number;
  destinationName: string;
  destinationAccount: string;
  destinationBank: string;
  priority: number;
  active: boolean;
  createdAt: string;
}

function formatNaira(kobo: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
  }).format(kobo / 100);
}

function describeRule(rule: Rule) {
  if (rule.type === "PERCENTAGE") {
    // Stored as basis points (100 = 1%).
    return `${rule.value / 100}% of salary`;
  }

  return `${formatNaira(rule.value)} fixed`;
}

function maskAccount(account: string) {
  const trimmed = account.trim();
  if (trimmed.length <= 4) return trimmed;
  return `•••• ${trimmed.slice(-4)}`;
}

async function getRules(): Promise<Rule[] | null> {
  try {
    const baseUrl =
      process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

    const response = await fetch(`${baseUrl}/api/rules`, {
      cache: "no-store",
    });

    if (!response.ok) {
      return null;
    }

    return response.json();
  } catch {
    return null;
  }
}

export default async function RulesPage() {
  const rules = await getRules();

  return (
    <div className="mx-auto w-full max-w-6xl space-y-8">
      <Reveal className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="flex items-center gap-2 text-sm font-medium text-purple-300">
            <Sparkles className="h-4 w-4" />
            Automation
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Your rules
          </h1>
          <p className="mt-2 max-w-lg text-gray-400">
            Design how each payday is split. Route funds to savings, family, and
            investments automatically.
          </p>
        </div>
        <CreateRuleModal />
      </Reveal>

      {rules === null ? (
        <GlassCard className="border-red-400/20 bg-red-500/5 p-6">
          <p className="text-sm font-medium text-red-300">
            We couldn&apos;t load your rules right now.
          </p>
          <p className="mt-1 text-sm text-gray-400">
            Please refresh the page to try again.
          </p>
        </GlassCard>
      ) : rules.length === 0 ? (
        <GlassCard className="p-12">
          <div className="mx-auto flex max-w-sm flex-col items-center gap-3 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-purple-400/20 bg-purple-400/10 text-purple-300">
              <Target className="h-7 w-7" />
            </span>
            <h2 className="text-xl font-semibold text-white">
              No rules yet
            </h2>
            <p className="text-sm text-gray-400">
              Create your first rule to put your salary on autopilot.
            </p>
          </div>
        </GlassCard>
      ) : (
        <Stagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {rules.map((rule) => {
            const Icon = rule.type === "PERCENTAGE" ? Percent : Banknote;

            return (
              <StaggerItem key={rule.id}>
                <GlassCard className="group h-full p-6">
                  <div className="flex items-start justify-between">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-purple-400/20 bg-purple-400/10 text-purple-300">
                      <Icon className="h-5 w-5" />
                    </span>
                    <DeleteRuleButton ruleId={rule.id} />
                  </div>

                  <h3 className="mt-4 text-lg font-semibold text-white">
                    {rule.destinationName}
                  </h3>
                  <p className="mt-1 text-sm text-gray-400">
                    {describeRule(rule)}
                  </p>

                  <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4 text-xs text-gray-500">
                    <span className="truncate">
                      {rule.destinationBank} •{" "}
                      {maskAccount(rule.destinationAccount)}
                    </span>
                    <span className="shrink-0 rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-gray-400">
                      Priority {rule.priority}
                    </span>
                  </div>
                </GlassCard>
              </StaggerItem>
            );
          })}
        </Stagger>
      )}
    </div>
  );
}
