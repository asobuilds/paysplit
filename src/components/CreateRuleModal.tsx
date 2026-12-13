"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus, X } from "lucide-react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type RuleTypeOption = "PERCENTAGE" | "FIXED";

const initialState = {
  type: "PERCENTAGE" as RuleTypeOption,
  value: "",
  destinationName: "",
  destinationAccount: "",
  destinationBank: "",
  priority: "0",
};

const fieldClass =
  "h-auto w-full rounded-lg border border-white/10 bg-[#09090b] px-4 py-3 text-white placeholder:text-gray-500 focus:border-[#33A7F5] focus:outline-none focus:ring-1 focus:ring-[#33A7F5] focus:ring-offset-0 focus-visible:border-[#33A7F5] focus-visible:ring-1 focus-visible:ring-[#33A7F5] focus-visible:ring-offset-0";

export function CreateRuleModal() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [form, setForm] = useState(initialState);

  function update<K extends keyof typeof initialState>(
    key: K,
    value: (typeof initialState)[K]
  ) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const rawValue = Number(form.value);
    const priority = Number(form.priority);

    if (!Number.isFinite(rawValue) || rawValue <= 0) {
      toast.error("Value must be a positive number");
      return;
    }

    if (form.type === "PERCENTAGE" && rawValue > 100) {
      toast.error("Percentage cannot exceed 100%");
      return;
    }

    if (!Number.isInteger(priority) || priority < 0) {
      toast.error("Priority must be a non-negative integer");
      return;
    }

    const trimmedAccount = form.destinationAccount.trim();
    if (!/^\d{10}$/.test(trimmedAccount)) {
      toast.error("Account number must be exactly 10 digits");
      return;
    }

    // Convert user-facing units to the stored integer units:
    // - PERCENTAGE: percent -> basis points (20% -> 2000), matching split-engine
    // - FIXED: NGN -> kobo (500 -> 50000)
    const value = Math.round(rawValue * 100);

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/rules", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          type: form.type,
          value,
          destinationName: form.destinationName.trim(),
          destinationAccount: trimmedAccount,
          destinationBank: form.destinationBank.trim(),
          priority,
        }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(data?.error ?? "Failed to create rule");
      }

      toast.success("Rule created successfully");
      setForm(initialState);
      router.refresh();
      setOpen(false);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to create rule"
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-[0_0_24px_rgba(130,81,238,0.45)] transition-all hover:from-purple-500 hover:to-indigo-500 hover:shadow-[0_0_32px_rgba(130,81,238,0.6)]">
          <Plus className="h-4 w-4" />
          Create Rule
        </Button>
      </DialogTrigger>
      <DialogContent className="mx-auto max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-white/10 bg-[#121212] p-6 text-white shadow-2xl sm:rounded-2xl [&>button]:hidden">
        <DialogHeader className="flex-row items-start justify-between gap-4 space-y-0 text-left">
          <div className="space-y-1">
            <DialogTitle className="text-lg font-semibold text-white">
              Add Split Rule
            </DialogTitle>
            <DialogDescription className="text-sm text-gray-400">
              Add a new split rule to route your salary automatically.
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
            <Label htmlFor="type" className="text-gray-300">
              Type
            </Label>
            <Select
              value={form.type}
              onValueChange={(value) =>
                update("type", value as RuleTypeOption)
              }
            >
              <SelectTrigger id="type" className={fieldClass}>
                <SelectValue placeholder="Select a type" />
              </SelectTrigger>
              <SelectContent className="border border-white/10 bg-[#09090b] text-white">
                <SelectItem
                  value="PERCENTAGE"
                  className="focus:bg-[#33A7F5]/20 focus:text-white"
                >
                  Percentage
                </SelectItem>
                <SelectItem
                  value="FIXED"
                  className="focus:bg-[#33A7F5]/20 focus:text-white"
                >
                  Fixed
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="value" className="text-gray-300">
              Value{" "}
              <span className="text-gray-500">
                ({form.type === "PERCENTAGE" ? "%" : "NGN"})
              </span>
            </Label>
            <Input
              id="value"
              type="number"
              min={0.01}
              step="0.01"
              required
              value={form.value}
              onChange={(e) => update("value", e.target.value)}
              placeholder={form.type === "PERCENTAGE" ? "e.g. 20" : "e.g. 500"}
              className={fieldClass}
            />
            <p className="text-xs text-gray-500">
              {form.type === "PERCENTAGE"
                ? "Enter a percentage of your salary (max 100)."
                : "Enter a fixed amount in Naira (₦)."}
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="destinationName" className="text-gray-300">
              Destination Name
            </Label>
            <Input
              id="destinationName"
              required
              value={form.destinationName}
              onChange={(e) => update("destinationName", e.target.value)}
              placeholder="e.g. Mum"
              className={fieldClass}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="destinationAccount" className="text-gray-300">
                Account Number
              </Label>
              <Input
                id="destinationAccount"
                required
                value={form.destinationAccount}
                onChange={(e) => update("destinationAccount", e.target.value)}
                placeholder="e.g. 0123456789"
                className={fieldClass}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="destinationBank" className="text-gray-300">
                Bank
              </Label>
              <Input
                id="destinationBank"
                required
                value={form.destinationBank}
                onChange={(e) => update("destinationBank", e.target.value)}
                placeholder="e.g. GTBank"
                className={fieldClass}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="priority" className="text-gray-300">
              Priority
            </Label>
            <Input
              id="priority"
              type="number"
              min={0}
              step={1}
              required
              value={form.priority}
              onChange={(e) => update("priority", e.target.value)}
              className={fieldClass}
            />
            <p className="text-xs text-gray-500">
              Lower numbers run first when a payday is processed.
            </p>
          </div>

          <DialogFooter className="pt-2">
            <Button
              type="submit"
              disabled={isSubmitting}
              aria-busy={isSubmitting}
              className="w-full bg-[#33A7F5] text-white transition-colors hover:bg-[#33A7F5]/90 disabled:opacity-60 sm:w-auto"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Creating...
                </>
              ) : (
                "Create Rule"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
