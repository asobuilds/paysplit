"use client";

import { useEffect, useRef, useState } from "react";
import { Check, MailCheck, Timer } from "lucide-react";
import { toast } from "sonner";

import { GlassCard } from "@/components/ui/GlassCard";

const OTP_LENGTH = 6;
const RESEND_COOLDOWN = 30;

export default function VerifyEmailPage() {
  const [digits, setDigits] = useState<string[]>(Array(OTP_LENGTH).fill(""));
  const [cooldown, setCooldown] = useState(RESEND_COOLDOWN);
  const refs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setInterval(() => setCooldown((c) => c - 1), 1000);
    return () => clearInterval(t);
  }, [cooldown]);

  function setDigit(index: number, value: string) {
    const clean = value.replace(/[^0-9]/g, "").slice(-1);
    setDigits((prev) => {
      const next = [...prev];
      next[index] = clean;
      return next;
    });
  }

  function handleChange(index: number, value: string) {
    if (value.length > 1) {
      // Pasted a longer string — spread across the boxes.
      const chars = value.replace(/[^0-9]/g, "").slice(0, OTP_LENGTH - index);
      const next = [...digits];
      for (let i = 0; i < chars.length; i++) {
        next[index + i] = chars[i];
      }
      setDigits(next);
      const focusIdx = Math.min(index + chars.length, OTP_LENGTH - 1);
      refs.current[focusIdx]?.focus();
      return;
    }

    setDigit(index, value);
    if (value && index < OTP_LENGTH - 1) refs.current[index + 1]?.focus();
  }

  function handleKeyDown(index: number, e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Backspace") {
      e.preventDefault();
      setDigits((prev) => {
        const next = [...prev];
        if (next[index]) {
          next[index] = "";
        } else if (index > 0) {
          next[index - 1] = "";
          refs.current[index - 1]?.focus();
        }
        return next;
      });
    } else if (e.key === "ArrowLeft" && index > 0) {
      refs.current[index - 1]?.focus();
    } else if (e.key === "ArrowRight" && index < OTP_LENGTH - 1) {
      refs.current[index + 1]?.focus();
    }
  }

  const code = digits.join("");
  const isComplete = code.length === OTP_LENGTH && digits.every(Boolean);

  function handleVerify() {
    if (!isComplete) {
      toast.error("Enter all 6 digits to verify your email.");
      return;
    }
    toast.success("Email verified", {
      description: "Backend verification is not wired up yet.",
    });
  }

  function handleResend() {
    setDigits(Array(OTP_LENGTH).fill(""));
    refs.current[0]?.focus();
    setCooldown(RESEND_COOLDOWN);
    toast.success("Verification code resent", {
      description: "Check your inbox (demo — no email sent yet).",
    });
  }

  return (
    <GlassCard className="p-8">
      <div className="mb-6 text-center">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-emerald-400/20 bg-emerald-400/10 text-emerald-300">
          <MailCheck className="h-6 w-6" />
        </span>
        <h1 className="mt-4 text-2xl font-bold tracking-tight text-white">
          Verify your email
        </h1>
        <p className="mt-1 text-sm text-gray-400">
          We sent a 6-digit code to your inbox.
        </p>
      </div>

      <div className="flex items-center justify-center gap-2 sm:gap-3">
        {digits.map((digit, i) => (
          <input
            key={i}
            ref={(el) => {
              refs.current[i] = el;
            }}
            value={digit}
            onChange={(e) => handleChange(i, e.target.value)}
            onKeyDown={(e) => handleKeyDown(i, e)}
            inputMode="numeric"
            maxLength={1}
            autoFocus={i === 0}
            aria-label={`Digit ${i + 1}`}
            className="h-14 w-11 rounded-xl border border-white/10 bg-white/5 text-center text-2xl font-bold text-white caret-emerald-400 transition-colors focus:border-emerald-400/50 focus:outline-none focus:ring-2 focus:ring-emerald-400/20"
          />
        ))}
      </div>

      <button
        type="button"
        onClick={handleVerify}
        disabled={!isComplete}
        className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-400 text-base font-bold text-black shadow-[0_0_20px_rgba(16,185,129,0.4)] transition-all enabled:hover:scale-[1.02] enabled:hover:shadow-[0_0_30px_rgba(16,185,129,0.6)] enabled:active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-emerald-400/40 disabled:cursor-not-allowed disabled:opacity-40"
      >
        <Check className="h-5 w-5" />
        Verify
      </button>

      <div className="mt-5 text-center text-sm text-gray-400">
        Didn&apos;t get the code?{" "}
        <button
          type="button"
          onClick={handleResend}
          disabled={cooldown > 0}
          className="inline-flex items-center gap-1 font-medium text-emerald-400 hover:text-emerald-300 disabled:cursor-not-allowed disabled:text-gray-600"
        >
          <Timer className="h-3.5 w-3.5" />
          {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend code"}
        </button>
      </div>
    </GlassCard>
  );
}
