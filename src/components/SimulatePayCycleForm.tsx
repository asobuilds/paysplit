"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { Loader2, Sparkles, Zap } from "lucide-react";
import { toast } from "sonner";

import { GlassCard } from "@/components/ui/GlassCard";
import { calculateSplits } from "@/lib/split-engine";

interface RuleInput {
  id: string;
  type: "PERCENTAGE" | "FIXED" | "HYBRID";
  value: number;
  destinationName: string;
  priority: number;
}

interface SimulatePayCycleFormProps {
  rules: RuleInput[];
  kycStatus?: string;
}

type SplitPreview = {
  destinationName: string;
  amount: number;
};

type SplitResult = { status: string };

export function SimulatePayCycleForm({ rules, kycStatus }: SimulatePayCycleFormProps) {
  const router = useRouter();
  const isKycVerified = kycStatus === "VERIFIED";
  const [amount, setAmount] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [splitPreview, setSplitPreview] = useState<SplitPreview[]>([]);
  // Generated on mount (not during SSR) to avoid a hydration mismatch. Retries
  // of a failed submit reuse the same key; it is rotated after a success so the
  // next pay cycle executes as a new operation.
  const [idempotencyKey, setIdempotencyKey] = useState("");

  useEffect(() => {
    setIdempotencyKey(crypto.randomUUID());
  }, []);

  // Run split calculation whenever amount or rules change
  useEffect(() => {
    const salary = Number(amount);
    if (!amount || isNaN(salary) || salary <= 0 || !rules || !Array.isArray(rules) || rules.length === 0) {
      setSplitPreview([]);
      return;
    }
    try {
      const grossAmountKobo = Math.round(salary * 100);
      const result = calculateSplits(grossAmountKobo, rules);
      const preview: SplitPreview[] = result.splits
        .filter((s) => s.amount > 0)
        .map((s) => ({
          destinationName: s.destinationName,
          amount: Math.round(s.amount / 100), // kobo to NGN
        }));
      setSplitPreview(preview);
    } catch {
      setSplitPreview([]);
    }
  }, [amount, rules]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isKycVerified) {
      toast.error("You must complete KYC to execute payouts.");
      return;
    }

    const ngn = Number(amount);
    if (!Number.isFinite(ngn) || ngn <= 0) {
      toast.error("Please enter a valid salary amount.");
      return;
    }

    // NGN -> kobo conversion happens on the client before hitting the API.
    const grossAmountKobo = Math.round(ngn * 100);

    setIsSubmitting(true);

    try {
      const payload = { grossAmountKobo, idempotencyKey };
      console.log("Submitting Pay Cycle payload:", payload);
      const res = await fetch("/api/paycycle/trigger", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        toast.error(data?.error ?? "Failed to trigger pay cycle.");
        return;
      }

      const failedSplits = Array.isArray(data?.splits)
        ? (data.splits as SplitResult[]).filter(
            (split) => split.status === "FAILED"
          ).length
        : 0;

      if (data?.status === "FAILED" || failedSplits > 0) {
        toast.error(
          failedSplits > 0
            ? `Pay cycle completed with ${failedSplits} failed transfer(s). Check the history for details.`
            : "Pay cycle failed. Check the history for details."
        );
      } else {
        toast.success("Pay cycle completed successfully.");
        setAmount("");
        setIdempotencyKey(crypto.randomUUID());
        router.refresh();
      }
    } catch {
      toast.error("An unexpected error occurred. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <GlassCard className="mx-auto w-full max-w-2xl p-8 sm:p-10">
      <div className="flex flex-col items-center text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-emerald-400/20 bg-emerald-400/10 text-emerald-300 shadow-[0_0_28px_rgba(16,185,129,0.25)]">
          <Zap className="h-6 w-6" />
        </span>
        <h2 className="mt-4 text-2xl font-bold tracking-tight text-white">
          Simulate Pay Cycle
        </h2>
        <p className="mt-1 max-w-sm text-sm text-gray-400">
          Simulate a salary arrival to test your automation.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-4 space-y-2">
        <div className="space-y-2">
          <label
            htmlFor="salaryAmount"
            className="text-xs font-medium uppercase tracking-wider text-gray-500"
          >
            Salary Amount (NGN)
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-xl font-semibold text-gray-400">
              ₦
            </span>
            <input
              id="salaryAmount"
              type="number"
              min={1}
              step="0.01"
              inputMode="decimal"
              placeholder="200,000"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              disabled={isSubmitting}
              className="h-16 w-full rounded-xl border border-white/10 bg-white/5 pl-10 pr-4 text-2xl font-semibold text-white placeholder:text-gray-600 transition-colors focus:border-emerald-400/40 focus:outline-none focus:ring-2 focus:ring-emerald-400/20 disabled:opacity-60"
            />
          </div>
        </div>

        {/* Split Preview Results */}
        {splitPreview.length > 0 && (
          <div className="mt-2 rounded-lg border border-white/10 bg-black/30 p-4">
            <strong className="text-sm font-medium text-emerald-400">
              Split preview:
            </strong>
            <div className="mt-2 space-y-1">
              {splitPreview.map((item, index) => (
                <div key={index} className="flex justify-between text-sm">
                  <span className="text-gray-300">{item.destinationName}</span>
                  <span className="font-medium text-emerald-400">
                    ₦{item.amount.toLocaleString("en-NG")}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitting || !isKycVerified}
          aria-busy={isSubmitting}
          title={!isKycVerified ? "Complete KYC to execute payouts" : undefined}
          className="group flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-400 text-base font-bold text-black shadow-[0_0_20px_rgba(16,185,129,0.4)] transition-all hover:scale-[1.02] active:scale-[0.98] hover:shadow-[0_0_30px_rgba(16,185,129,0.6)] focus:outline-none focus:ring-2 focus:ring-emerald-400/40 disabled:cursor-not-allowed disabled:opacity-60 disabled:shadow-none disabled:hover:scale-100"
        >
          {isSubmitting ? (
            <div className="flex items-center gap-2">
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>Processing...</span>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 transition-transform group-hover:scale-110" />
              <span>Execute Pay Cycle</span>
            </div>
          )}
        </button>
      </form>

      <p className="text-center text-xs text-gray-500 mt-3">
        Amounts are converted to kobo (×100) before submission. All splits are
        executed atomically via Paystack.
      </p>
    </GlassCard>
  );
}