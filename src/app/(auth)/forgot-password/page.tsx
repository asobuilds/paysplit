"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { GlassCard } from "@/components/ui/GlassCard";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const inputClass =
  "h-11 w-full rounded-xl border border-white/10 bg-white/5 px-4 text-sm text-white placeholder:text-gray-500 transition-colors focus:border-emerald-400/40 focus:outline-none focus:ring-2 focus:ring-emerald-400/20";
const labelClass =
  "text-xs font-medium uppercase tracking-wider text-gray-400";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast.error("Please enter a valid email address.");
      return;
    }

    // MOCK: No email provider is configured yet.
    // In production, this would call an API route that sends a reset link
    // via a provider like Resend or SendGrid.
    setSent(true);
  }

  return (
    <GlassCard className="p-8">
      <div className="mb-6 text-center">
        <h1 className="text-2xl font-bold tracking-tight text-white">
          Reset your password
        </h1>
        <p className="mt-1 text-sm text-gray-400">
          Enter your email and we&apos;ll send you a reset link.
        </p>
      </div>

      {sent ? (
        <div className="rounded-xl border border-emerald-400/20 bg-emerald-400/5 p-4 text-center">
          <p className="text-sm text-emerald-300">
            If an account exists, a reset link has been sent to{" "}
            <span className="font-semibold text-white">{email}</span>.
          </p>
          <p className="mt-2 text-xs text-gray-400">
            Check your inbox (and spam folder) for the email.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email" className={labelClass}>
              Email
            </Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass}
            />
          </div>

          <button
            type="submit"
            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-400 text-base font-bold text-black shadow-[0_0_20px_rgba(16,185,129,0.4)] transition-all hover:scale-[1.02] hover:shadow-[0_0_30px_rgba(16,185,129,0.6)] active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-emerald-400/40"
          >
            Send reset link
          </button>
        </form>
      )}

      <p className="mt-6 text-center text-sm text-gray-400">
        Remembered it?{" "}
        <a
          href="/login"
          className="font-medium text-emerald-400 hover:text-emerald-300"
        >
          Back to sign in
        </a>
      </p>
    </GlassCard>
  );
}
