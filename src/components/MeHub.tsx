"use client";

import { useState, useRef, type ChangeEvent, type FormEvent } from "react";
import NextImage from "next/image";
import { useRouter } from "next/navigation";
import {
  Camera,
  Copy,
  LogOut,
  Shield,
  User,
  Users,
  Loader2,
  Percent,
  Banknote,
  PiggyBank,
  Check,
} from "lucide-react";
import { toast } from "sonner";

import { GlassCard } from "@/components/ui/GlassCard";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface MeHubProps {
  user: {
    name: string;
    email: string;
    avatarUrl: string;
    expectedSalaryDate: number | null;
  };
  rules: { type: string; value: number; destinationName: string; active: boolean }[];
  goals: { name: string; targetAmount: number; currentAmount: number }[];
  userId: string;
}

function formatNaira(kobo: number) {
  return `₦${(kobo / 100).toLocaleString("en-NG")}`;
}

function describeRule(rule: { type: string; value: number; destinationName: string }) {
  if (rule.type === "PERCENTAGE") {
    return `${rule.value / 100}% to ${rule.destinationName}`;
  }
  return `${formatNaira(rule.value)} to ${rule.destinationName}`;
}

export function MeHub({ user, rules, goals, userId }: MeHubProps) {
  const router = useRouter();
  const [name, setName] = useState(user?.name ?? "");
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl ?? "");
  const [expectedSalaryDate, setExpectedSalaryDate] = useState(
    user?.expectedSalaryDate != null ? String(user.expectedSalaryDate) : ""
  );
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);

  const [loggingOut, setLoggingOut] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Bulletproof guard (after hooks so the Rules of Hooks are respected). If a
  // failed Prisma fetch left any prop undefined/null, degrade gracefully
  // instead of crashing to the generic error screen.
  if (!user || !rules || !goals) {
    return <div className="p-8 text-center text-white">Loading...</div>;
  }

  function handleAvatarChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = async () => {
        const canvas = document.createElement("canvas");
        const maxSize = 200;
        let width = img.width;
        let height = img.height;
        if (width > height) {
          height = Math.round((height * maxSize) / width);
          width = maxSize;
        } else {
          width = Math.round((width * maxSize) / height);
          height = maxSize;
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, width, height);
        const base64 = canvas.toDataURL("image/jpeg", 0.8);

        setAvatarUrl(base64);
        try {
          const res = await fetch("/api/user", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({ avatarUrl: base64 }),
          });
          const data = await res.json().catch(() => null);
          if (!res.ok) throw new Error(data?.error ?? "Upload failed");
          toast.success("Profile picture updated.");
        } catch (err) {
          toast.error(err instanceof Error ? err.message : "Failed to upload avatar.");
          setAvatarUrl(user.avatarUrl);
        }
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  }

  async function handleProfileSubmit(e: FormEvent) {
    e.preventDefault();

    const salaryDay = expectedSalaryDate.trim();
    let parsedSalaryDay: number | null = null;

    if (salaryDay !== "") {
      parsedSalaryDay = Number(salaryDay);
      if (
        !Number.isInteger(parsedSalaryDay) ||
        parsedSalaryDay < 1 ||
        parsedSalaryDay > 31
      ) {
        toast.error("Expected salary day must be a number between 1 and 31.");
        return;
      }
    }

    setSavingProfile(true);
    try {
      const res = await fetch("/api/user", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          name: name.trim(),
          expectedSalaryDate: parsedSalaryDay,
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.error ?? "Failed to update profile");
      toast.success("Profile updated successfully.");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update profile");
    } finally {
      setSavingProfile(false);
    }
  }

  async function handlePasswordSubmit(e: FormEvent) {
    e.preventDefault();
    if (!currentPassword) {
      toast.error("Current password is required.");
      return;
    }
    if (newPassword.length < 8) {
      toast.error("New password must be at least 8 characters.");
      return;
    }
    setSavingPassword(true);
    try {
      const res = await fetch("/api/user", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.error ?? "Failed to update password");
      toast.success("Password updated successfully.");
      setCurrentPassword("");
      setNewPassword("");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update password");
    } finally {
      setSavingPassword(false);
    }
  }

  async function handleCopyReferral() {
    const refLink = `${window.location.origin}/signup?ref=${userId}`;
    try {
      await navigator.clipboard.writeText(refLink);
      toast.success("Referral link copied!");
    } catch {
      toast.error("Failed to copy link.");
    }
  }

  async function handleLogout() {
    setLoggingOut(true);
    try {
      const res = await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });
      if (!res.ok) throw new Error("Logout failed");
      toast.success("Logged out successfully.");
      router.push("/login");
      router.refresh();
    } catch {
      toast.error("Failed to log out.");
    } finally {
      setLoggingOut(false);
    }
  }

  const inputClass = "h-11 w-full rounded-xl border border-white/10 bg-black/50 px-4 text-sm text-white placeholder:text-gray-500 focus:border-emerald-400/40 focus:outline-none focus:ring-2 focus:ring-emerald-400/20";
  const labelClass = "text-xs font-medium uppercase tracking-wider text-gray-400";

  return (
    <div className="relative w-full min-h-screen bg-[#09090b]">
      <NextImage
        src="/coins.jpg"
        fill
        className="object-cover object-center z-0 opacity-60 scale-110"
        alt="Coins Background"
        priority
      />
      <div className="absolute inset-0 bg-[#09090b]/60 z-0" />
      <div className="relative z-10 mx-auto max-w-2xl px-4 md:px-8 py-12">
        {/* Header: Avatar + Name + Email */}
        <div className="flex flex-col items-center mb-10">
          <div className="relative">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt="Avatar"
                className="w-32 h-32 md:w-40 md:h-40 rounded-full object-cover border-4 border-white/10 shadow-2xl"
              />
            ) : (
              <div className="flex w-32 h-32 md:w-40 md:h-40 items-center justify-center rounded-full border-2 border-emerald-400/30 bg-emerald-400/10 text-5xl font-bold text-emerald-300">
                {(user.name || user.email)[0]?.toUpperCase()}
              </div>
            )}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-10 h-10 absolute bottom-0 right-0 flex items-center justify-center rounded-full border border-white/20 bg-[#111115] text-gray-300 transition-colors hover:text-white hover:border-emerald-400/40"
              aria-label="Upload avatar"
            >
              <Camera className="h-4 w-4" />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleAvatarChange}
            />
          </div>

          <h1 className="mt-4 text-xl font-bold text-white">
            {user.name || "User"}
          </h1>
          <p className="mt-1 text-sm text-gray-400">{user.email}</p>
        </div>

        <div className="flex flex-col gap-6">
          {/* Refer a Friend */}
          <GlassCard className="bg-[#121215] border border-white/10 shadow-2xl rounded-2xl backdrop-blur-none p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-400/20 bg-cyan-400/10 text-cyan-300">
                  <Users className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="text-base font-semibold text-white">Refer a Friend</h2>
                  <p className="text-xs text-gray-400">Share your link and earn rewards.</p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleCopyReferral}
                className="flex items-center gap-1.5 rounded-lg border border-cyan-400/30 bg-cyan-400/10 px-3 py-2 text-xs font-medium text-cyan-300 transition-colors hover:bg-cyan-400/20"
              >
                <Copy className="h-3.5 w-3.5" />
                Copy Link
              </button>
            </div>
          </GlassCard>

          {/* Profile */}
          <GlassCard className="bg-[#121215] border border-white/10 shadow-2xl rounded-2xl backdrop-blur-none p-6">
            <div className="flex items-center gap-3 mb-5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-purple-400/20 bg-purple-400/10 text-purple-300">
                <User className="h-5 w-5" />
              </span>
              <h2 className="text-base font-semibold text-white">Profile</h2>
            </div>

            <form onSubmit={handleProfileSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="me-name" className={labelClass}>Full Name</Label>
                <Input
                  id="me-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className={inputClass}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="me-salary-day" className={labelClass}>
                  Expected Salary Day (1-31)
                </Label>
                <Input
                  id="me-salary-day"
                  type="number"
                  min={1}
                  max={31}
                  inputMode="numeric"
                  value={expectedSalaryDate}
                  onChange={(e) => setExpectedSalaryDate(e.target.value)}
                  placeholder="e.g. 25"
                  className={inputClass}
                />
              </div>
              <button
                type="submit"
                disabled={savingProfile}
                className="flex h-10 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 text-sm font-bold text-white shadow-[0_0_16px_rgba(130,81,238,0.3)] transition-all hover:scale-[1.02] disabled:opacity-60"
              >
                {savingProfile ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                Save
              </button>
            </form>
          </GlassCard>

          {/* Active Rules (read-only) */}
          <GlassCard className="bg-[#121215] border border-white/10 shadow-2xl rounded-2xl backdrop-blur-none p-6">
            <div className="flex items-center gap-3 mb-4">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-400/20 bg-emerald-400/10 text-emerald-300">
                <Percent className="h-5 w-5" />
              </span>
              <h2 className="text-base font-semibold text-white">Your Rules</h2>
            </div>
            {rules.length === 0 ? (
              <p className="text-sm text-gray-500">No active rules yet.</p>
            ) : (
              <ul className="space-y-2">
                {rules.map((rule, i) => (
                  <li key={i} className="flex items-center justify-between rounded-lg border border-white/5 bg-white/[0.02] px-3 py-2 text-sm">
                    <span className="flex items-center gap-2 text-gray-300">
                      {rule.type === "PERCENTAGE" ? (
                        <Percent className="h-3.5 w-3.5 text-emerald-400" />
                      ) : (
                        <Banknote className="h-3.5 w-3.5 text-emerald-400" />
                      )}
                      {describeRule(rule)}
                    </span>
                    <span className="text-xs text-gray-500">{rule.active ? "Active" : "Paused"}</span>
                  </li>
                ))}
              </ul>
            )}
          </GlassCard>

          {/* Savings Goals (read-only) */}
          <GlassCard className="bg-[#121215] border border-white/10 shadow-2xl rounded-2xl backdrop-blur-none p-6">
            <div className="flex items-center gap-3 mb-4">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-400/20 bg-amber-400/10 text-amber-300">
                <PiggyBank className="h-5 w-5" />
              </span>
              <h2 className="text-base font-semibold text-white">Savings Goals</h2>
            </div>
            {goals.length === 0 ? (
              <p className="text-sm text-gray-500">No goals yet.</p>
            ) : (
              <ul className="space-y-2">
                {goals.map((goal, i) => {
                  const pct = goal.targetAmount > 0 ? Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100)) : 0;
                  return (
                    <li key={i} className="rounded-lg border border-white/5 bg-white/[0.02] px-3 py-2 text-sm">
                      <div className="flex items-center justify-between">
                        <span className="text-gray-300">{goal.name}</span>
                        <span className="text-xs text-emerald-400 font-medium">{pct}% funded</span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </GlassCard>

          {/* Security */}
          <GlassCard className="bg-[#121215] border border-white/10 shadow-2xl rounded-2xl backdrop-blur-none p-6">
            <div className="flex items-center gap-3 mb-5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-red-400/20 bg-red-400/10 text-red-300">
                <Shield className="h-5 w-5" />
              </span>
              <h2 className="text-base font-semibold text-white">Security</h2>
            </div>

            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="me-current-pw" className={labelClass}>Current Password</Label>
                <Input
                  id="me-current-pw"
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  className={inputClass}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="me-new-pw" className={labelClass}>New Password</Label>
                <Input
                  id="me-new-pw"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  autoComplete="new-password"
                  placeholder="At least 8 characters"
                  className={inputClass}
                />
              </div>
              <button
                type="submit"
                disabled={savingPassword}
                className="flex h-10 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-600 to-red-500 text-sm font-bold text-white shadow-[0_0_16px_rgba(239,68,68,0.25)] transition-all hover:scale-[1.02] disabled:opacity-60"
              >
                {savingPassword ? <Loader2 className="h-4 w-4 animate-spin" /> : <Shield className="h-4 w-4" />}
                Update Password
              </button>
            </form>
          </GlassCard>

          {/* Sign Out */}
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-red-400/20 bg-red-500/5 text-sm font-bold text-red-400 transition-all hover:bg-red-500/10 hover:border-red-400/40 disabled:opacity-50"
          >
            {loggingOut ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogOut className="h-4 w-4" />}
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
}
