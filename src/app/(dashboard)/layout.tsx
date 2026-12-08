import Link from "next/link";

import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";

export const metadata = {
  title: "PaySplit Dashboard",
  description: "Manage your salary splits and pay cycles.",
};

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const userId = getSession();

  if (!userId) {
    redirect("/login");
  }

  return (
    <div className="dark relative min-h-screen overflow-hidden bg-[#070b14] font-sans text-white">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 left-1/4 h-96 w-96 rounded-full bg-emerald-500/20 blur-[100px]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute top-1/3 right-0 h-96 w-96 rounded-full bg-purple-500/20 blur-[100px]"
      />

      <nav className="sticky top-0 z-50 border-b border-white/10 bg-[#070b14]/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6 py-3">
          <Link
            href="/"
            className="flex items-center gap-2 text-xl font-bold tracking-tight text-white"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-400 to-teal-500 text-sm font-bold text-[#04140d] shadow-[0_0_18px_rgba(16,185,129,0.45)]">
              P
            </span>
            <span>PaySplit</span>
          </Link>
          <div className="flex items-center gap-1 sm:gap-2">
            <Link
              href="/dashboard"
              className="rounded-lg px-3 py-2 text-sm font-medium text-gray-300 transition-colors hover:bg-white/5 hover:text-white"
            >
              Dashboard
            </Link>
            <Link
              href="/rules"
              className="rounded-lg px-3 py-2 text-sm font-medium text-gray-300 transition-colors hover:bg-white/5 hover:text-white"
            >
              Rules
            </Link>
            <Link
              href="/savings"
              className="rounded-lg px-3 py-2 text-sm font-medium text-gray-300 transition-colors hover:bg-white/5 hover:text-white"
            >
              Savings
            </Link>
          </div>
        </div>
      </nav>

      <main className="relative mx-auto max-w-6xl px-6 py-10">{children}</main>

      <footer className="relative border-t border-white/10 bg-white/[0.02] px-6 py-6">
        <div className="mx-auto max-w-6xl text-center text-xs text-gray-500">
          PaySplit © 2026. Automated salary routing.
        </div>
      </footer>
    </div>
  );
}
