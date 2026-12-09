"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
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

export interface EditableRule {
  id: string;
  type: string;
  value: number;
  destinationName: string;
  destinationAccount: string;
  destinationBank: string;
  priority: number;
}

const fieldClass =
  "border-white/10 bg-white/5 text-white placeholder:text-gray-500 focus-visible:ring-purple-400/30";

export function EditRuleForm({ rule }: { rule: EditableRule }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    type: (rule.type === "FIXED" ? "FIXED" : "PERCENTAGE") as RuleTypeOption,
    value: String(rule.value / 100),
    destinationName: rule.destinationName,
    destinationAccount: rule.destinationAccount,
    destinationBank: rule.destinationBank,
    priority: String(rule.priority),
  });

  function update<K extends keyof typeof form>(key: K, value: string) {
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

    setLoading(true);

    try {
      const response = await fetch(`/api/rules/${rule.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: form.type,
          value: Math.round(rawValue * 100),
          destinationName: form.destinationName.trim(),
          destinationAccount: form.destinationAccount.trim(),
          destinationBank: form.destinationBank.trim(),
          priority,
        }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(data?.error ?? "Failed to update rule");
      }

      toast.success("Rule updated successfully");
      router.push(`/rules/${rule.id}`);
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to update rule"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="type" className="text-gray-300">
          Type
        </Label>
        <Select
          value={form.type}
          onValueChange={(value) => update("type", value as RuleTypeOption)}
        >
          <SelectTrigger
            id="type"
            className="border-white/10 bg-white/5 text-white focus:ring-purple-400/30"
          >
            <SelectValue placeholder="Select a type" />
          </SelectTrigger>
          <SelectContent className="border-white/10 bg-[#0a0f1c] text-white">
            <SelectItem
              value="PERCENTAGE"
              className="focus:bg-purple-500/20 focus:text-white"
            >
              Percentage
            </SelectItem>
            <SelectItem
              value="FIXED"
              className="focus:bg-purple-500/20 focus:text-white"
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
          onChange={(event) => update("value", event.target.value)}
          className={fieldClass}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="destinationName" className="text-gray-300">
          Destination Name
        </Label>
        <Input
          id="destinationName"
          required
          value={form.destinationName}
          onChange={(event) => update("destinationName", event.target.value)}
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
            onChange={(event) =>
              update("destinationAccount", event.target.value)
            }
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
            onChange={(event) => update("destinationBank", event.target.value)}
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
          onChange={(event) => update("priority", event.target.value)}
          className={fieldClass}
        />
      </div>

      <div className="flex justify-end pt-2">
        <Button
          type="submit"
          disabled={loading}
          className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-[0_0_24px_rgba(130,81,238,0.4)] transition-all hover:from-purple-500 hover:to-indigo-500 disabled:shadow-none"
        >
          {loading ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </form>
  );
}
