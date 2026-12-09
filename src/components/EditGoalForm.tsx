"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export interface EditableGoal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  targetDate: string;
}

const fieldClass =
  "border-white/10 bg-white/5 text-white placeholder:text-gray-500 focus-visible:ring-emerald-400/30";

function toDateInput(value: string) {
  return new Date(value).toISOString().slice(0, 10);
}

export function EditGoalForm({ goal }: { goal: EditableGoal }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: goal.name,
    target: String(goal.targetAmount / 100),
    targetDate: toDateInput(goal.targetDate),
  });

  function update<K extends keyof typeof form>(key: K, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const ngn = Number(form.target);

    if (!form.name.trim()) {
      toast.error("Give your goal a name.");
      return;
    }
    if (!Number.isFinite(ngn) || ngn <= 0) {
      toast.error("Enter a target amount greater than zero.");
      return;
    }
    if (Math.round(ngn * 100) < goal.currentAmount) {
      toast.error("Target cannot be lower than the amount already saved.");
      return;
    }
    if (!form.targetDate) {
      toast.error("Pick a target date.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`/api/savings/${goal.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          targetAmount: Math.round(ngn * 100),
          targetDate: form.targetDate,
        }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(data?.error ?? "Failed to update goal");
      }

      toast.success("Savings goal updated successfully");
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to update goal"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="goalName" className="text-gray-300">
          Goal Name
        </Label>
        <Input
          id="goalName"
          required
          value={form.name}
          onChange={(event) => update("name", event.target.value)}
          className={fieldClass}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="goalTarget" className="text-gray-300">
          Target Amount (NGN)
        </Label>
        <Input
          id="goalTarget"
          type="number"
          min={0.01}
          step="0.01"
          inputMode="decimal"
          required
          value={form.target}
          onChange={(event) => update("target", event.target.value)}
          className={fieldClass}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="goalDate" className="text-gray-300">
          Target Date
        </Label>
        <Input
          id="goalDate"
          type="date"
          required
          value={form.targetDate}
          onChange={(event) => update("targetDate", event.target.value)}
          className={`${fieldClass} [color-scheme:dark]`}
        />
      </div>

      <div className="flex justify-end pt-2">
        <Button
          type="submit"
          disabled={loading}
          className="bg-gradient-to-r from-emerald-600 to-teal-500 text-white shadow-[0_0_24px_rgba(16,185,129,0.4)] transition-all hover:from-emerald-500 hover:to-teal-400 disabled:shadow-none"
        >
          {loading ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </form>
  );
}
