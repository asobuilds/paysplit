"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { PiggyBank, Plus } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const initialState = {
  name: "",
  target: "",
  targetDate: "",
};

const fieldClass =
  "w-full border-white/10 bg-white/5 text-white placeholder:text-gray-500 focus-visible:ring-emerald-400/30";

export function CreateGoalModal() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState(initialState);

  function update<K extends keyof typeof initialState>(
    key: K,
    value: (typeof initialState)[K]
  ) {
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
    if (!form.targetDate) {
      toast.error("Pick a target date.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/goals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          name: form.name.trim(),
          targetAmount: Math.round(ngn * 100), // NGN -> kobo
          targetDate: form.targetDate,
        }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(data?.error ?? "Failed to create goal");
      }

      toast.success("Savings goal created");
      setForm(initialState);
      router.refresh();
      setOpen(false);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to create goal"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2 bg-gradient-to-r from-emerald-600 to-teal-500 text-white shadow-[0_0_24px_rgba(16,185,129,0.4)] hover:from-emerald-500 hover:to-teal-400">
          <Plus className="h-4 w-4" />
          New Goal
        </Button>
      </DialogTrigger>
      <DialogContent className="mx-auto max-h-[90vh] w-full max-w-md overflow-y-auto border-white/10 bg-[#0a0f1c]/95 p-4 text-white backdrop-blur-2xl sm:p-6">
        <DialogHeader>
          <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-emerald-400/20 bg-emerald-400/10 text-emerald-300">
            <PiggyBank className="h-5 w-5" />
          </span>
          <DialogTitle className="text-white">New Savings Goal</DialogTitle>
          <DialogDescription className="text-gray-400">
            Set a target amount and a deadline.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pb-8 mb-8">
          <div className="space-y-2">
            <Label htmlFor="goalName" className="text-gray-300">
              Goal Name
            </Label>
            <Input
              id="goalName"
              required
              value={form.name}
              onChange={(e) => update("name", e.target.value)}
              placeholder="e.g. Emergency Fund"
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
              onChange={(e) => update("target", e.target.value)}
              placeholder="e.g. 50000"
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
              onChange={(e) => update("targetDate", e.target.value)}
              className={`${fieldClass} [color-scheme:dark]`}
            />
          </div>

          <DialogFooter className="pt-2">
            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-emerald-600 to-teal-500 text-white shadow-[0_0_24px_rgba(16,185,129,0.4)] transition-all hover:from-emerald-500 hover:to-teal-400 disabled:shadow-none sm:w-auto"
            >
              {loading ? "Creating..." : "Create Goal"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
