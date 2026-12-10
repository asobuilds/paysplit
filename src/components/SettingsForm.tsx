"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Shield, User } from "lucide-react";
import { toast } from "sonner";

import { GlassCard } from "@/components/ui/GlassCard";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface SettingsFormProps {
  initialName: string;
  email: string;
}

export function SettingsForm({ initialName, email }: SettingsFormProps) {
  const router = useRouter();

  // Profile state
  const [name, setName] = useState(initialName);
  const [savingProfile, setSavingProfile] = useState(false);

  // Security state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);

  async function handleProfileSubmit(e: FormEvent) {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await fetch("/api/user", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ name: name.trim() }),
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

  return (
    <div className="flex flex-col gap-8">
      {/* Profile Information */}
      <GlassCard className="p-6 md:p-8">
        <div className="flex items-center gap-3 mb-6">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-purple-400/20 bg-purple-400/10 text-purple-300">
            <User className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-lg font-semibold text-white">Profile Information</h2>
            <p className="text-xs text-gray-400">Update your name and view your email.</p>
          </div>
        </div>

        <form onSubmit={handleProfileSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="fullName" className="text-xs font-medium uppercase tracking-wider text-gray-400">
              Full Name
            </Label>
            <Input
              id="fullName"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              className="h-11 w-full rounded-xl border border-white/10 bg-white/5 px-4 text-sm text-white placeholder:text-gray-500 focus:border-purple-400/40 focus:outline-none focus:ring-2 focus:ring-purple-400/20"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="email" className="text-xs font-medium uppercase tracking-wider text-gray-400">
              Email
            </Label>
            <Input
              id="email"
              value={email}
              readOnly
              className="h-11 w-full rounded-xl border border-white/10 bg-white/5 px-4 text-sm text-gray-400 cursor-not-allowed"
            />
            <p className="text-xs text-gray-500">Email cannot be changed.</p>
          </div>

          <button
            type="submit"
            disabled={savingProfile}
            className="flex h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 text-sm font-bold text-white shadow-[0_0_20px_rgba(130,81,238,0.4)] transition-all hover:scale-[1.02] disabled:opacity-60 disabled:shadow-none"
          >
            {savingProfile ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              "Update Profile"
            )}
          </button>
        </form>
      </GlassCard>

      {/* Security */}
      <GlassCard className="p-6 md:p-8">
        <div className="flex items-center gap-3 mb-6">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-red-400/20 bg-red-400/10 text-red-300">
            <Shield className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-lg font-semibold text-white">Security</h2>
            <p className="text-xs text-gray-400">Change your account password.</p>
          </div>
        </div>

        <form onSubmit={handlePasswordSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="currentPassword" className="text-xs font-medium uppercase tracking-wider text-gray-400">
              Current Password
            </Label>
            <Input
              id="currentPassword"
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete="current-password"
              className="h-11 w-full rounded-xl border border-white/10 bg-white/5 px-4 text-sm text-white placeholder:text-gray-500 focus:border-red-400/40 focus:outline-none focus:ring-2 focus:ring-red-400/20"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="newPassword" className="text-xs font-medium uppercase tracking-wider text-gray-400">
              New Password
            </Label>
            <Input
              id="newPassword"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="At least 8 characters"
              autoComplete="new-password"
              className="h-11 w-full rounded-xl border border-white/10 bg-white/5 px-4 text-sm text-white placeholder:text-gray-500 focus:border-red-400/40 focus:outline-none focus:ring-2 focus:ring-red-400/20"
            />
          </div>

          <button
            type="submit"
            disabled={savingPassword}
            className="flex h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-600 to-red-500 text-sm font-bold text-white shadow-[0_0_20px_rgba(239,68,68,0.3)] transition-all hover:scale-[1.02] disabled:opacity-60 disabled:shadow-none"
          >
            {savingPassword ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Updating...
              </>
            ) : (
              "Update Password"
            )}
          </button>
        </form>
      </GlassCard>
    </div>
  );
}
