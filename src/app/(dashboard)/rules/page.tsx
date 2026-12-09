import Image from "next/image";
import Link from "next/link";
import { cookies } from "next/headers";
import {
  Banknote,
  Percent,
  Sparkles,
  Target,
} from "lucide-react";

import { CreateRuleModal } from "@/components/CreateRuleModal";
import { RuleCardActions } from "@/components/RuleCardActions";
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

    // Server-side fetches do NOT forward the browser's cookies automatically.
    // Forward the session cookie so the /api/rules GET auth check passes.
    const cookieStore = await cookies();
    const cookieHeader = cookieStore
      .getAll()
      .map((cookie) => `${cookie.name}=${cookie.value}`)
      .join("; ");

    const response = await fetch(`${baseUrl}/api/rules`, {
      cache: "no-store",
      headers: cookieHeader ? { cookie: cookieHeader } : undefined,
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
    <div className="flex flex-col min-h-screen pb-32 w-full">
      {/* Hero */}
      <div className="relative isolate w-full overflow-hidden py-12 md:py-20">
        <Image
          src="/images/naira-notes.jpg"
          fill
          className="z-0 object-cover object-center opacity-70"
          alt="Naira Background"
          priority
        />
        <div className="absolute inset-0 z-0 bg-black/40" />
        <div className="absolute bottom-0 left-0 right-0 h-64 bg-gradient-to-t from-[#09090b] via-[#09090b]/60 to-transparent z-0 pointer-events-none" />

        <div className="relative z-10 mx-auto w-full max-w-6xl px-4 md:px-8">
          <Reveal>
              <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 relative z-10 max-w-3xl rounded-3xl border border-white/10 bg-black/40 p-6 backdrop-blur-md md:p-8">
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
        </div>
      </div>

      {/* Rules grid on solid dark background */}
      <div className="relative z-10 w-full bg-[#09090b] px-4 pt-8 pb-32 mt-0 md:px-8">
        <div className="mx-auto w-full max-w-6xl">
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
            <Stagger className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pb-32">
              {rules.map((rule) => {
                const Icon = rule.type === "PERCENTAGE" ? Percent : Banknote;

                return (
                    <StaggerItem key={rule.id} className="h-full">
                    <GlassCard className="group relative h-full flex flex-col p-6 transition-all duration-300 hover:scale-[1.02] hover:shadow-[0_0_20px_rgba(16,185,129,0.1)] hover:border-emerald-500/30">
                      <Link
                        href={`/rules/${rule.id}`}
                        aria-label={`View rule for ${rule.destinationName}`}
                        className="absolute inset-0 z-10 rounded-2xl"
                      />

                      <div className="flex items-start justify-between gap-4">
                        <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-purple-400/20 bg-purple-400/10 text-purple-300">
                          <Icon className="h-5 w-5" />
                        </span>
                        <div className="relative z-20">
                          <RuleCardActions ruleId={rule.id} />
                        </div>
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
                        <span className="shrink-0 rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-gray-200">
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
      </div>
    </div>
  );
}
