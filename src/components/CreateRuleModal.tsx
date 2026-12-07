"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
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

export function CreateRuleModal() {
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

    // Convert user-facing units to the stored integer units:
    // - PERCENTAGE: percent -> basis points (20% -> 2000), matching split-engine
    // - FIXED: NGN -> kobo (500 -> 50000)
    const value = Math.round(rawValue * 100);

    setLoading(true);

    try {
      const response = await fetch("/api/rules", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: form.type,
          value,
          destinationName: form.destinationName.trim(),
          destinationAccount: form.destinationAccount.trim(),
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
      setOpen(false);
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to create rule"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>Create Rule</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create Rule</DialogTitle>
          <DialogDescription>
            Add a new split rule to route your salary.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="type">Type</Label>
            <Select
              value={form.type}
              onValueChange={(value) =>
                update("type", value as RuleTypeOption)
              }
            >
              <SelectTrigger id="type">
                <SelectValue placeholder="Select a type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="PERCENTAGE">Percentage</SelectItem>
                <SelectItem value="FIXED">Fixed</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="value">
              Value{" "}
              <span className="text-muted-foreground">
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
            />
            <p className="text-xs text-muted-foreground">
              {form.type === "PERCENTAGE"
                ? "Enter a percentage of your salary (max 100)."
                : "Enter a fixed amount in Naira (₦)."}
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="destinationName">Destination Name</Label>
            <Input
              id="destinationName"
              required
              value={form.destinationName}
              onChange={(e) => update("destinationName", e.target.value)}
              placeholder="e.g. GTBank Savings"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="destinationAccount">Destination Account</Label>
            <Input
              id="destinationAccount"
              required
              value={form.destinationAccount}
              onChange={(e) => update("destinationAccount", e.target.value)}
              placeholder="e.g. 0123456789"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="destinationBank">Destination Bank</Label>
            <Input
              id="destinationBank"
              required
              value={form.destinationBank}
              onChange={(e) => update("destinationBank", e.target.value)}
              placeholder="e.g. GTBank"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="priority">Priority</Label>
            <Input
              id="priority"
              type="number"
              min={0}
              step={1}
              required
              value={form.priority}
              onChange={(e) => update("priority", e.target.value)}
            />
          </div>

          <DialogFooter>
            <Button type="submit" disabled={loading}>
              {loading ? "Creating..." : "Create Rule"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
