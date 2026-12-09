"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface RuleActiveToggleProps {
  ruleId: string;
  initialActive: boolean;
}

export function RuleActiveToggle({ ruleId, initialActive }: RuleActiveToggleProps) {
  const router = useRouter();
  const [active, setActive] = useState(initialActive);
  const [loading, setLoading] = useState(false);

  async function handleToggle() {
    const next = !active;
    setLoading(true);

    try {
      const response = await fetch(`/api/rules/${ruleId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ active: next }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(data?.error ?? "Failed to update rule");
      }

      setActive(next);
      toast.success(next ? "Rule activated" : "Rule paused");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to update rule");
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      role="switch"
      aria-checked={active}
      aria-label={active ? "Pause rule" : "Activate rule"}
      disabled={loading}
      onClick={handleToggle}
      className={cn(
        "relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-400/30 disabled:cursor-not-allowed disabled:opacity-60",
        active
          ? "border-emerald-400/40 bg-emerald-500/70"
          : "border-white/15 bg-white/10"
      )}
    >
      <span
        className={cn(
          "pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform",
          active ? "translate-x-6" : "translate-x-1"
        )}
      />
    </button>
  );
}
