"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Plus, X } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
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
  "h-auto w-full rounded-lg border border-white/10 bg-[#09090b] px-4 py-3 text-white placeholder:text-gray-500 focus:border-[#33A7F5] focus:outline-none focus:ring-1 focus:ring-[#33A7F5] focus:ring-offset-0 focus-visible:border-[#33A7F5] focus-visible:ring-1 focus-visible:ring-[#33A7F5] focus-visible:ring-offset-0";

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

      toast.success("Wallet created");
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
      <DialogContent className="mx-auto max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-white/10 bg-[#121212] p-6 text-white shadow-2xl sm:rounded-2xl [&>button]:hidden">
        <DialogHeader className="flex-row items-start justify-between gap-4 space-y-0 text-left">
          <div className="space-y-1">
            <DialogTitle className="text-lg font-semibold text-white">
              Create New Wallet
            </DialogTitle>
            <DialogDescription className="text-sm text-gray-400">
              Set a target amount and a deadline.
            </DialogDescription>
          </div>
          <DialogClose asChild>
            <button
              type="button"
              aria-label="Close"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-gray-400 transition-colors hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </DialogClose>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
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
              className="w-full bg-[#33A7F5] text-white transition-colors hover:bg-[#33A7F5]/90 disabled:opacity-60 sm:w-auto"
            >
              {loading ? "Creating..." : "Create Goal"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
