"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

interface SimulatePayCycleFormProps {
  onSuccess?: () => void;
}

type SplitResult = { status: string };

export function SimulatePayCycleForm({ onSuccess }: SimulatePayCycleFormProps) {
  const router = useRouter();
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const ngn = Number(amount);
    if (!Number.isFinite(ngn) || ngn <= 0) {
      toast.error("Please enter a valid salary amount.");
      return;
    }

    // NGN -> kobo conversion happens on the client before hitting the API.
    const grossAmountKobo = Math.round(ngn * 100);

    setLoading(true);

    try {
      const res = await fetch("/api/paycycle/trigger", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ grossAmountKobo }),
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
      }

      onSuccess?.();
      router.refresh();
    } catch {
      toast.error("An unexpected error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Simulate Pay Cycle</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="flex flex-col gap-2">
            <Label htmlFor="salaryAmount">Salary Amount (NGN)</Label>
            <Input
              id="salaryAmount"
              type="number"
              min={1}
              step="0.01"
              placeholder="e.g. 200000"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              disabled={loading}
              className="w-48"
            />
          </div>
          <Button type="submit" disabled={loading} className="w-full">
            {loading ? "Processing..." : "Run Pay Cycle"}
          </Button>
        </form>
        <Separator />
        <p className="text-xs text-muted-foreground">
          Amounts are converted to kobo (×100) before submission. All splits are
          executed atomically via Paystack.
        </p>
      </CardContent>
    </Card>
  );
}
