import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

import { DashboardNav } from "@/components/DashboardNav";
import { AIAssistant } from "@/components/AIAssistant";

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

  const user = await prisma.user
    .findUnique({
      where: { id: session.userId },
      select: { name: true, avatarUrl: true },
    })
    .catch(() => null);

  const navUser = {
    name: user?.name ?? "",
    avatarUrl: user?.avatarUrl ?? "",
  };

  return (
    <div className="dark min-h-screen flex flex-col bg-[#09090b] font-sans text-white">
      <DashboardNav user={navUser} />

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

      <AIAssistant userName={navUser.name} />
    </div>
  );
}
