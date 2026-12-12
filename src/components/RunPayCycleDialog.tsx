"use client";

import { useState } from "react";
import { Zap } from "lucide-react";

import { SimulatePayCycleForm } from "@/components/SimulatePayCycleForm";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";

interface RuleInput {
  id: string;
  type: "PERCENTAGE" | "FIXED" | "HYBRID";
  value: number;
  destinationName: string;
  priority: number;
}

interface RunPayCycleDialogProps {
  rules: RuleInput[];
  kycStatus: string;
}

export function RunPayCycleDialog({
  rules,
  kycStatus,
}: RunPayCycleDialogProps) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button
          type="button"
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#33A7F5] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#33A7F5]/90"
        >
          <Zap className="h-4 w-4" />
          Run Pay Cycle
        </button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl border-0 bg-transparent p-0 shadow-none">
        <SimulatePayCycleForm rules={rules} kycStatus={kycStatus} />
      </DialogContent>
    </Dialog>
  );
}
