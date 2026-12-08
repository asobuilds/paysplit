"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { UserPlus } from "lucide-react";
import { toast } from "sonner";

import { GlassCard } from "@/components/ui/GlassCard";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const inputClass =
  "h-11 w-full rounded-xl border border-white/10 bg-white/5 px-4 text-sm text-white placeholder:text-gray-500 transition-colors focus:border-emerald-400/40 focus:outline-none focus:ring-2 focus:ring-emerald-400/20";
const labelClass =
  "text-xs font-medium uppercase tracking-wider text-gray-400";

type Errors = {
  name?: string;
  email?: string;
  password?: string;
  confirm?: string;
};

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<Errors>({});

  function validate() {
    const next: Errors = {};
    if (!name.trim()) next.name = "Name is required.";
    if (!email.trim()) next.email = "Email is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      next.email = "Enter a valid email address.";
    if (!password) next.password = "Password is required.";
    else if (password.length < 8)
      next.password = "Password must be at least 8 characters.";
    if (!confirm) next.confirm = "Please confirm your password.";
    else if (confirm !== password)
      next.confirm = "Passwords do not match.";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!validate()) return;

    fetch("/api/auth/register", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name,
        email,
        password,
      }),
    })
      .then((res) => {
        if (!res.ok) return res.json().then((json) => Promise.reject(json));
        return res.json();
      })
      .then(() => {
        router.push("/dashboard");
        router.refresh();
        toast.success("Account created!");

        // Reset form
        setName("");
        setEmail("");
        setPassword("");
        setConfirm("");
        setErrors({});
      })
      .catch((err) => {
        toast.error(err?.error || "Sign-up failed");
      });
  }

  const field = (
    id: keyof Errors,
    label: string,
    value: string,
    setValue: (v: string) => void,
    props: React.InputHTMLAttributes<HTMLInputElement> = {}
  ) => (
    <div className="space-y-2">
      <Label htmlFor={id} className={labelClass}>
        {label}
      </Label>
      <Input
        id={id}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        aria-invalid={Boolean(errors[id])}
        className={inputClass}
        {...props}
      />
      {errors[id] && <p className="text-xs text-red-400">{errors[id]}</p>}
    </div>
  );

  return (
    <GlassCard className="p-8">
      <div className="mb-6 text-center">
        <h1 className="text-2xl font-bold tracking-tight text-white">
          Create your account
        </h1>
        <p className="mt-1 text-sm text-gray-400">
          Put your salary on autopilot in a few seconds.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {field("name", "Name", name, setName, {
          autoComplete: "name",
          placeholder: "Ada Okafor",
        })}

        {field("email", "Email", email, setEmail, {
          type: "email",
          autoComplete: "email",
          placeholder: "you@example.com",
        })}

        {field("password", "Password", password, setPassword, {
          type: "password",
          autoComplete: "new-password",
          placeholder: "At least 8 characters",
        })}

        {field("confirm", "Confirm password", confirm, setConfirm, {
          type: "password",
          autoComplete: "new-password",
          placeholder: "Re-enter password",
        })}

        <button
          type="submit"
          className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 text-base font-bold text-white shadow-[0_0_24px_rgba(130,81,238,0.45)] transition-all hover:scale-[1.02] hover:shadow-[0_0_32px_rgba(130,81,238,0.6)] active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-purple-400/40"
        >
          <UserPlus className="h-5 w-5" />
          Create Account
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-gray-400">
        Already have an account?{" "}
        <button
          type="button"
          onClick={() => router.push("/login")}
          className="font-medium text-emerald-400 hover:text-emerald-300"
        >
          Sign in
        </button>
      </p>
    </GlassCard>
  );
}
