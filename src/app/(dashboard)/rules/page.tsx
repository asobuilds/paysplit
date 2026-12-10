import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Banknote,
  Percent,
  Sparkles,
  Target,
} from "lucide-react";

import { CreateRuleModal } from "@/components/CreateRuleModal";
import { RuleCardActions } from "@/components/RuleCardActions";
import { RuleActiveToggle } from "@/components/RuleActiveToggle";
import {
  Reveal,
  Stagger,
  StaggerItem,
} from "@/components/motion/Reveal";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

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
  createdAt: Date;
}

function formatNaira(kobo: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
  }).format(kobo / 100);
}

function describeRule(rule: Pick<Rule, "type" | "value">) {
  if (rule.type === "PERCENTAGE") {
    return `${rule.value / 100}% of salary`;
  }

  return `${formatNaira(rule.value)} fixed`;
}

function maskAccount(account: string) {
  const trimmed = account.trim();
  if (trimmed.length <= 4) return trimmed;
  return `•••• ${trimmed.slice(-4)}`;
}

export default async function RulesPage() {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  const rules = await prisma.rule
    .findMany({
      where: { userId: session.userId },
      orderBy: [{ active: "desc" }, { priority: "asc" }],
    })
    .catch(() => []);

  return (
    <div className="relative overflow-hidden flex flex-col min-h-screen w-full pb-32 bg-[#09090b]">
      <Image src="/images/naira-notes.jpg" fill className="object-cover object-center z-0 opacity-80" alt="Naira Background" priority />
      <div className="absolute inset-0 bg-black/30 z-0" />
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#09090b] via-[#09090b]/80 to-transparent z-0 pointer-events-none" />

      <div className="relative z-10 w-full max-w-7xl mx-auto flex flex-col flex-grow px-4 md:px-8 pt-12 pb-24">
        <Reveal>
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 relative z-10 max-w-3xl rounded-3xl border border-white/10 bg-black/40 p-6 md:p-8 mb-8 backdrop-blur-md">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="flex items-center gap-2 text-sm font-medium text-emerald-300">
                  <Sparkles className="h-4 w-4" />
                  Automation
                </p>
                <h1 className="mt-2 bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-3xl font-bold tracking-tight text-transparent md:text-5xl">
                  Architect Your Cashflow
                </h1>
                <p className="mt-2 max-w-lg text-gray-300">
                  Define the destiny of every naira. Create automated rules that
                  route your salary to your priorities, so you never have to choose
                  between today&apos;s needs and tomorrow&apos;s dreams.
                </p>
              </div>
              <CreateRuleModal />
            </div>
          </div>
        </Reveal>

        {rules.length === 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 gap-y-24 gap-x-6 mt-4">
            <div className="bg-[#121215] border border-white/10 rounded-2xl p-12 h-full flex flex-col justify-between md:col-span-2 lg:col-span-3">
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
            </div>
          </div>
        ) : (
          <Stagger className="grid grid-cols-1 md:grid-cols-3 gap-6 gap-y-24 mb-24 mt-4">
            {rules.map((rule) => {
              const Icon = rule.type === "PERCENTAGE" ? Percent : Banknote;

              return (
                <StaggerItem key={rule.id} className="h-full">
                  <div className={`group relative h-full flex flex-col justify-between bg-[#121215] border rounded-2xl p-6 transition-all duration-300 hover:scale-[1.02] hover:shadow-[0_0_20px_rgba(16,185,129,0.1)] ${rule.active ? "border-white/10 hover:border-emerald-500/30" : "border-white/5 opacity-70"}`}>
                    <Link
                      href={`/rules/${rule.id}`}
                      aria-label={`View rule for ${rule.destinationName}`}
                      className="absolute inset-0 z-10 rounded-2xl"
                    />

                    <div>
                      <div className="flex items-start justify-between gap-4">
                        <span className={`flex h-11 w-11 items-center justify-center rounded-xl border ${rule.active ? "border-purple-400/20 bg-purple-400/10 text-purple-300" : "border-white/10 bg-white/5 text-gray-400"}`}>
                          <Icon className="h-5 w-5" />
                        </span>
                        <div className="relative z-20 flex items-center gap-2">
                          <span className={`text-xs font-medium ${rule.active ? "text-emerald-400" : "text-gray-500"}`}>
                            {rule.active ? "Active" : "Paused"}
                          </span>
                          <RuleActiveToggle ruleId={rule.id} initialActive={rule.active} />
                          <RuleCardActions ruleId={rule.id} />
                        </div>
                      </div>

                      <h3 className={`mt-4 text-lg font-semibold ${rule.active ? "text-white" : "text-gray-300"}`}>
                        {rule.destinationName}
                      </h3>
                      <p className="mt-1 text-sm text-gray-400">
                        {describeRule(rule)}
                      </p>
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4 text-xs text-gray-500">
                      <span className="truncate">
                        {rule.destinationBank} •{" "}
                        {maskAccount(rule.destinationAccount)}
                      </span>
                      <span className="shrink-0 rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-gray-200">
                        Priority {rule.priority}
                      </span>
                    </div>
                  </div>
                </StaggerItem>
              );
            })}
          </Stagger>
        )}
      </div>
    </div>
  );
}
