"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Camera, CheckCircle2, Loader2, ScanFace, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";

import { GlassCard } from "@/components/ui/GlassCard";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const SANDBOX_BVN = "22212345678";

const bvnSchema = z
  .string()
  .trim()
  .regex(/^\d{11}$/, "BVN must be exactly 11 digits");

interface KycFormProps {
  initialStatus: string;
  collectionAccountNumber: string;
}

export function KycForm({
  initialStatus,
  collectionAccountNumber,
}: KycFormProps) {
  const router = useRouter();
  const [bvn, setBvn] = useState(SANDBOX_BVN);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(initialStatus);
  const [accountNumber, setAccountNumber] = useState(collectionAccountNumber);

  const isVerified = status === "VERIFIED";

  // Liveness check (simulated): idle -> checking (2s) -> verified.
  const [livenessStatus, setLivenessStatus] = useState<
    "idle" | "checking" | "verified"
  >("idle");

  function handleStartLiveness() {
    if (livenessStatus === "checking") return;
    setLivenessStatus("checking");
    // Placeholder for a real webcam/liveness provider (e.g. Smile ID, AWS
    // Rekognition): we only simulate the round-trip for now.
    setTimeout(() => setLivenessStatus("verified"), 2000);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();

    const parsed = bvnSchema.safeParse(bvn);
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Invalid BVN.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/kyc", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ bvn: parsed.data }),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        toast.error(data?.error ?? "BVN verification failed.");
        return;
      }

      setStatus(data?.kycStatus ?? "VERIFIED");
      setAccountNumber(data?.collectionAccountNumber ?? "");
      setBvn("");
      toast.success("KYC verified successfully.");
      router.refresh();
    } catch {
      toast.error("An unexpected error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <GlassCard className="mx-auto w-full max-w-xl p-8 sm:p-10">
      <div className="flex flex-col items-center text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-emerald-400/20 bg-emerald-400/10 text-emerald-300 shadow-[0_0_28px_rgba(16,185,129,0.25)]">
          <ShieldCheck className="h-6 w-6" />
        </span>
        <h1 className="mt-4 text-2xl font-bold tracking-tight text-white">
          Verify Your Identity
        </h1>
        <p className="mt-1 max-w-sm text-sm text-gray-400">
          Complete KYC with your BVN to unlock payouts and receive your
          collection account.
        </p>
      </div>

      {isVerified ? (
        <div className="mt-8 flex flex-col items-center gap-3 rounded-xl border border-emerald-400/30 bg-emerald-400/10 p-6 text-center">
          <CheckCircle2 className="h-8 w-8 text-emerald-400" />
          <p className="text-sm font-medium text-emerald-200">
            Your identity is verified.
          </p>
          {accountNumber && (
            <p className="text-sm text-gray-300">
              Your Collection Account:{" "}
              <span className="font-mono font-semibold text-emerald-300">
                {accountNumber}
              </span>
            </p>
          )}
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-8 space-y-4">
          <div className="space-y-2">
            <Label
              htmlFor="bvn"
              className="text-xs font-medium uppercase tracking-wider text-gray-500"
            >
              BVN (11 digits)
            </Label>
            <Input
              id="bvn"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              maxLength={11}
              placeholder="Enter your 11-digit BVN"
              value={bvn}
              onChange={(e) =>
                setBvn(e.target.value.replace(/\D/g, "").slice(0, 11))
              }
              disabled={loading}
              className="h-14 rounded-xl border-white/10 bg-white/5 text-lg font-semibold text-white placeholder:text-gray-600 focus-visible:ring-emerald-400/40"
            />
            <p className="text-xs text-gray-500">
              Sandbox testing BVN: {SANDBOX_BVN}
            </p>
          </div>

          {/* Liveness Check (simulated) */}
          <div className="space-y-3 rounded-xl border border-white/10 bg-black/30 p-4">
            <div className="flex items-center gap-2">
              <ScanFace className="h-4 w-4 text-emerald-400" />
              <h2 className="text-sm font-semibold text-white">Liveness Check</h2>
            </div>

            <div className="relative flex h-40 flex-col items-center justify-center overflow-hidden rounded-lg border border-white/10 bg-gradient-to-b from-white/5 to-black/40 text-center">
              {livenessStatus === "verified" ? (
                <div className="flex flex-col items-center gap-2">
                  <CheckCircle2 className="h-10 w-10 text-emerald-400" />
                  <p className="text-sm font-semibold text-emerald-300">
                    Liveness Verified ✅
                  </p>
                </div>
              ) : livenessStatus === "checking" ? (
                <div className="flex flex-col items-center gap-2">
                  <Loader2 className="h-10 w-10 animate-spin text-emerald-400" />
                  <p className="text-sm text-gray-300">
                    Checking your liveness...
                  </p>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2">
                  <Camera className="h-10 w-10 text-gray-500" />
                  <p className="text-sm text-gray-400">
                    Confirm you are a real person before payouts.
                  </p>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleStartLiveness}
              disabled={livenessStatus !== "idle"}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-emerald-400/30 bg-emerald-400/10 text-sm font-semibold text-emerald-300 transition-colors hover:bg-emerald-400/20 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {livenessStatus === "idle" && (
                <>
                  <ScanFace className="h-4 w-4" />
                  <span>Start Liveness Check</span>
                </>
              )}
              {livenessStatus === "checking" && (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Checking...</span>
                </>
              )}
              {livenessStatus === "verified" && (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Liveness Verified</span>
                </>
              )}
            </button>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-400 text-base font-bold text-black shadow-[0_0_20px_rgba(16,185,129,0.4)] transition-all hover:scale-[1.02] active:scale-[0.98] hover:shadow-[0_0_30px_rgba(16,185,129,0.6)] focus:outline-none focus:ring-2 focus:ring-emerald-400/40 disabled:cursor-not-allowed disabled:opacity-60 disabled:shadow-none"
          >
            {loading ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                <span>Verifying...</span>
              </>
            ) : (
              <>
                <ShieldCheck className="h-5 w-5" />
                <span>Verify BVN</span>
              </>
            )}
          </button>
        </form>
      )}
    </GlassCard>
  );
}
