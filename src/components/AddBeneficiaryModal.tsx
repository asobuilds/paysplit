"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Plus, Users } from "lucide-react";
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
  bank: "",
  accountNumber: "",
};

const fieldClass =
  "w-full border-white/10 bg-white/5 text-white placeholder:text-gray-500 focus-visible:ring-emerald-400/30";

export function AddBeneficiaryModal() {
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

    if (!form.name.trim()) {
      toast.error("Enter the beneficiary's name.");
      return;
    }
    if (!form.bank.trim()) {
      toast.error("Enter the bank.");
      return;
    }
    if (!/^\d{10}$/.test(form.accountNumber.trim())) {
      toast.error("Account number must be exactly 10 digits.");
      return;
    }

    setLoading(true);

    try {
      // Beneficiaries are the destinations of rules, so we persist one as a
      // FIXED rule with a zero NGN value. The destination fields carry the
      // directory entry; the amount is set when the rule is actually used.
      const response = await fetch("/api/rules", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          type: "FIXED",
          value: 1,
          destinationName: form.name.trim(),
          destinationBank: form.bank.trim(),
          destinationAccount: form.accountNumber.trim(),
        }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(data?.error ?? "Failed to add beneficiary");
      }

      toast.success("Beneficiary added");
      setForm(initialState);
      setOpen(false);
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to add beneficiary"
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
          Add Beneficiary
        </Button>
      </DialogTrigger>
      <DialogContent className="mx-auto max-h-[90vh] w-full max-w-md overflow-y-auto border-white/10 bg-[#0a0f1c]/95 p-4 text-white backdrop-blur-2xl sm:p-6">
        <DialogHeader>
          <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-emerald-400/20 bg-emerald-400/10 text-emerald-300">
            <Users className="h-5 w-5" />
          </span>
          <DialogTitle className="text-white">Add Beneficiary</DialogTitle>
          <DialogDescription className="text-gray-400">
            Save a payout destination you can route rules to.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pb-8 mb-8">
          <div className="space-y-2">
            <Label htmlFor="beneficiaryName" className="text-gray-300">
              Name
            </Label>
            <Input
              id="beneficiaryName"
              required
              value={form.name}
              onChange={(e) => update("name", e.target.value)}
              placeholder="e.g. Ada Obi"
              className={fieldClass}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="beneficiaryBank" className="text-gray-300">
              Bank
            </Label>
            <Input
              id="beneficiaryBank"
              required
              value={form.bank}
              onChange={(e) => update("bank", e.target.value)}
              placeholder="e.g. GTBank"
              className={fieldClass}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="beneficiaryAccount" className="text-gray-300">
              Account Number
            </Label>
            <Input
              id="beneficiaryAccount"
              required
              inputMode="numeric"
              maxLength={10}
              value={form.accountNumber}
              onChange={(e) =>
                update("accountNumber", e.target.value.replace(/\D/g, "").slice(0, 10))
              }
              placeholder="0123456789"
              className={fieldClass}
            />
          </div>

          <DialogFooter className="pt-2">
            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-emerald-600 to-teal-500 text-white shadow-[0_0_24px_rgba(16,185,129,0.4)] transition-all hover:from-emerald-500 hover:to-teal-400 disabled:shadow-none sm:w-auto"
            >
              {loading ? "Saving..." : "Save Beneficiary"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
