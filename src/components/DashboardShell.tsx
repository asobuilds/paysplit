"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";

import { Sidebar, type SidebarUser } from "@/components/Sidebar";

interface DashboardShellProps {
  user: SidebarUser;
  children: ReactNode;
}

export function DashboardShell({ user, children }: DashboardShellProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);

  const contentOffset = isCollapsed ? "md:pl-20" : "md:pl-64";

  return (
    <>
      <Sidebar
        user={user}
        isCollapsed={isCollapsed}
        onToggleCollapsed={() => setIsCollapsed((value) => !value)}
      />

      <main
        className={`relative w-full flex-1 pt-16 transition-all duration-300 ease-in-out md:pt-0 ${contentOffset}`}
      >
        {children}
      </main>

      <footer
        className={`relative border-t border-white/5 bg-[#111115] px-6 py-12 transition-all duration-300 ease-in-out ${contentOffset}`}
      >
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
    </>
  );
}
