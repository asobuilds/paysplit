"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  CheckCircle2,
  Loader2,
  ScanFace,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";

import { GlassCard } from "@/components/ui/GlassCard";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

const SANDBOX_BVN = "22212345678";

const bvnSchema = z
  .string()
  .trim()
  .regex(/^\d{11}$/, "BVN must be exactly 11 digits");

const countries = [
  "Nigeria",
  "Ghana",
  "Kenya",
  "South Africa",
  "United Kingdom",
  "United States",
  "Canada",
  "Other",
];

interface KycFormProps {
  initialStatus: string;
  collectionAccountNumber: string;
}

type VerificationRegion = "nigeria" | "international";

export function KycForm({
  initialStatus,
  collectionAccountNumber,
}: KycFormProps) {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [country, setCountry] = useState("Nigeria");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [verificationRegion, setVerificationRegion] =
    useState<VerificationRegion>("nigeria");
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
    setTimeout(() => setLivenessStatus("verified"), 2000);
  }

  function goToNextStep() {
    if (step === 1) {
      if (
        !firstName.trim() ||
        !lastName.trim() ||
        !phoneNumber.trim()
      ) {
        toast.error("Please complete your profile details.");
        return;
      }
    }

    setStep((current) => Math.min(3, current + 1));
  }

  function goToPreviousStep() {
    setStep((current) => Math.max(1, current - 1));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();

    if (step < 3) {
      goToNextStep();
      return;
    }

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
    <GlassCard className="mx-auto w-full max-w-2xl rounded-3xl p-8">
      <div className="flex flex-col items-center text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#33A7F5]/20 bg-[#33A7F5]/10 text-[#33A7F5]">
          <ShieldCheck className="h-6 w-6" />
        </span>
        <h1 className="mt-4 text-2xl font-bold tracking-tight text-white">
          Verify Your Identity
        </h1>
        <p className="mt-1 max-w-md text-sm text-gray-400">
          Complete the three-step KYC flow to unlock payouts and receive your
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
        <>
          <div className="mt-6">
            <div className="flex items-center justify-between text-xs font-medium">
              <span className="text-[#33A7F5]">Step {step} of 3</span>
              <span className="text-gray-500">
                {step === 1
                  ? "Profile Basics"
                  : step === 2
                    ? "Verification Region"
                    : "Verify & Liveness"}
              </span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-[#33A7F5] transition-all duration-300"
                style={{ width: `${(step / 3) * 100}%` }}
              />
            </div>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            {step === 1 && (
              <div className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="firstName" className="text-gray-300">
                      First Name
                    </Label>
                    <Input
                      id="firstName"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      placeholder="Enter first name"
                      className="h-12 rounded-xl border-white/10 bg-white/5 text-white placeholder:text-gray-600 focus-visible:ring-[#33A7F5]/40"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lastName" className="text-gray-300">
                      Last Name
                    </Label>
                    <Input
                      id="lastName"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      placeholder="Enter last name"
                      className="h-12 rounded-xl border-white/10 bg-white/5 text-white placeholder:text-gray-600 focus-visible:ring-[#33A7F5]/40"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="country" className="text-gray-300">
                    Country
                  </Label>
                  <select
                    id="country"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="h-12 w-full rounded-xl border border-white/10 bg-[#181818] px-3 text-sm text-white outline-none transition-colors focus:border-[#33A7F5]/50 focus:ring-2 focus:ring-[#33A7F5]/20"
                  >
                    {countries.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phoneNumber" className="text-gray-300">
                    Phone Number
                  </Label>
                  <Input
                    id="phoneNumber"
                    type="tel"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="+234 800 000 0000"
                    className="h-12 rounded-xl border-white/10 bg-white/5 text-white placeholder:text-gray-600 focus-visible:ring-[#33A7F5]/40"
                  />
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-3">
                <label
                  className={cn(
                    "flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors",
                    verificationRegion === "nigeria"
                      ? "border-[#33A7F5] bg-[#33A7F5]/10"
                      : "border-white/10 bg-white/5 hover:border-white/20"
                  )}
                >
                  <input
                    type="radio"
                    name="verificationRegion"
                    value="nigeria"
                    checked={verificationRegion === "nigeria"}
                    onChange={() => setVerificationRegion("nigeria")}
                    className="mt-1 accent-[#33A7F5]"
                  />
                  <span>
                    <span className="block text-sm font-semibold text-white">
                      Nigeria Identity
                    </span>
                    <span className="mt-0.5 block text-xs text-gray-400">
                      Verify with BVN + NIN.
                    </span>
                  </span>
                </label>

                <label
                  className={cn(
                    "flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors",
                    verificationRegion === "international"
                      ? "border-[#33A7F5] bg-[#33A7F5]/10"
                      : "border-white/10 bg-white/5 hover:border-white/20"
                  )}
                >
                  <input
                    type="radio"
                    name="verificationRegion"
                    value="international"
                    checked={verificationRegion === "international"}
                    onChange={() => setVerificationRegion("international")}
                    className="mt-1 accent-[#33A7F5]"
                  />
                  <span>
                    <span className="block text-sm font-semibold text-white">
                      International ID
                    </span>
                    <span className="mt-0.5 block text-xs text-gray-400">
                      Verify with Passport / Driver&apos;s License.
                    </span>
                  </span>
                </label>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-5">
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
                    className="h-14 rounded-xl border-white/10 bg-white/5 text-lg font-semibold text-white placeholder:text-gray-600 focus-visible:ring-[#33A7F5]/40"
                  />
                  <p className="text-xs text-gray-500">
                    Sandbox testing BVN: {SANDBOX_BVN}
                  </p>
                </div>

                <div className="space-y-3 rounded-xl border border-white/10 bg-[#181818] p-4">
                  <div className="flex items-center gap-2">
                    <ScanFace className="h-4 w-4 text-[#33A7F5]" />
                    <h2 className="text-sm font-semibold text-white">
                      Biometric Liveness
                    </h2>
                  </div>

                  <div className="relative flex h-40 flex-col items-center justify-center overflow-hidden rounded-lg border border-white/10 bg-[#121212] text-center">
                    {livenessStatus === "verified" ? (
                      <div className="flex flex-col items-center gap-2">
                        <CheckCircle2 className="h-10 w-10 text-emerald-400" />
                        <p className="text-sm font-semibold text-emerald-300">
                          Liveness Verified ✅
                        </p>
                      </div>
                    ) : livenessStatus === "checking" ? (
                      <div className="flex flex-col items-center gap-2">
                        <Loader2 className="h-10 w-10 animate-spin text-[#33A7F5]" />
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
                    className="flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-[#33A7F5]/30 bg-[#33A7F5]/10 text-sm font-semibold text-[#33A7F5] transition-colors hover:bg-[#33A7F5]/20 disabled:cursor-not-allowed disabled:opacity-60"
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
              </div>
            )}

            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
              {step > 1 ? (
                <button
                  type="button"
                  onClick={goToPreviousStep}
                  disabled={loading}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 text-sm font-semibold text-gray-300 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-60"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back
                </button>
              ) : (
                <span />
              )}

              {step < 3 ? (
                <button
                  type="submit"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#33A7F5] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#33A7F5]/90"
                >
                  Continue
                  <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#33A7F5] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#33A7F5]/90 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Verifying...
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="h-4 w-4" />
                      Verify BVN
                    </>
                  )}
                </button>
              )}
            </div>
          </form>
        </>
      )}
    </GlassCard>
  );
}
