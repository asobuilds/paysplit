import Link from "next/link";

import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";

export const metadata = {
  title: "PaySplit Dashboard",
  description: "Manage your salary splits and pay cycles.",
};

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  return (
    <div className="dark min-h-screen flex flex-col bg-[#09090b] font-sans text-white">
      <nav className="fixed top-0 left-0 z-50 w-full bg-[#09090b]/80 backdrop-blur-md border-b border-white/5">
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

      <main className="relative flex-1 w-full pt-16">{children}</main>

      <footer className="relative border-t border-white/5 bg-[#111115] px-6 py-12">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-3 text-center">
          <Link
            href="/"
            className="flex items-center gap-2 text-lg font-bold tracking-tight text-white"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-400 to-cyan-500 text-sm font-bold text-[#04140d] shadow-[0_0_18px_rgba(16,185,129,0.45)]">
              P
            </span>
            <span>PaySplit</span>
          </Link>
          <p className="bg-gradient-to-r from-emerald-400/80 to-cyan-400/80 bg-clip-text text-xs font-medium text-transparent">
            Automated salary routing. Built for the future.
          </p>
          <p className="text-xs text-gray-500">
            PaySplit © 2026. Automated salary routing.
          </p>
        </div>
      </footer>
    </div>
  );
}
