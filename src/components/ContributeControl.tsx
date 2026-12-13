"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Coins, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface ContributeControlProps {
  goalId: string;
  goalName: string;
  currentAmount: number; // kobo
  targetAmount: number; // kobo
}

export function ContributeControl({
  goalId,
  goalName,
  currentAmount,
  targetAmount,
}: ContributeControlProps) {
  const router = useRouter();
  const [amount, setAmount] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const funded = currentAmount >= targetAmount;

  async function handleContribute(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const ngn = Number(amount);
    if (!Number.isFinite(ngn) || ngn <= 0) {
      toast.error("Enter a valid contribution amount.");
      return;
    }
    if (funded) {
      toast.info("This goal is already fully funded.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch(`/api/goals/${goalId}/contribute`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: Math.round(ngn * 100) }), // NGN -> kobo
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(data?.error ?? "Failed to contribute.");
      }

      toast.success(`Added ₦${ngn.toLocaleString("en-NG")} to ${goalName}.`, {
        description: `Mock transfer ${data?.transfer?.reference ?? ""}`.trim(),
      });
      setAmount("");
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to contribute."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  if (funded) {
    return (
      <p className="text-xs font-medium text-emerald-400">
        ✓ Fully funded
      </p>
    );
  }

  return (
    <form onSubmit={handleContribute} className="flex items-center gap-2">
      <div className="relative flex-1">
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-400">
          ₦
        </span>
        <input
          type="number"
          min={0.01}
          step="0.01"
          inputMode="decimal"
          placeholder="0.00"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          disabled={isSubmitting}
          aria-label={`Contribute to ${goalName}`}
          className="h-10 w-full rounded-lg border border-white/10 bg-white/5 pl-7 pr-3 text-sm text-white placeholder:text-gray-500 focus:border-emerald-400/40 focus:outline-none focus:ring-2 focus:ring-emerald-400/20 disabled:opacity-60"
        />
      </div>
      <button
        type="submit"
        disabled={isSubmitting}
        aria-busy={isSubmitting}
        className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#33A7F5] px-3 text-sm font-semibold text-white transition-colors hover:bg-[#33A7F5]/80 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isSubmitting ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Coins className="h-4 w-4" />
        )}
        {isSubmitting ? "Adding..." : "Contribute"}
      </button>
    </form>
  );
}
