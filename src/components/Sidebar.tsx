"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Wallet,
  Users,
  Zap,
  Receipt,
  FileText,
  Mail,
  ShieldCheck,
  LogOut,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  Code2,
} from "lucide-react";
import { toast } from "sonner";

export interface SidebarUser {
  name: string;
  email: string;
  avatarUrl: string;
  role: string;
}

interface SidebarProps {
  user: SidebarUser;
  isCollapsed: boolean;
  onToggleCollapsed: () => void;
}

const baseLinks = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/transactions", label: "Transactions", icon: Receipt },
  { href: "/savings", label: "My Wallet", icon: Wallet },
  { href: "/rules", label: "Split Rules", icon: Zap },
  { href: "/beneficiaries", label: "Beneficiaries", icon: Users },
  { href: "/invoices", label: "Invoices", icon: FileText },
  { href: "/contact", label: "Contact", icon: Mail },
];

export function Sidebar({
  user,
  isCollapsed,
  onToggleCollapsed,
}: SidebarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [loggingOut, setLoggingOut] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const isAdmin = user.role === "ADMIN";
  const links = isAdmin
    ? [...baseLinks, { href: "/admin", label: "Admin", icon: ShieldCheck }]
    : baseLinks;

  async function handleLogout() {
    setLoggingOut(true);
    setIsMobileMenuOpen(false);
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
      toast.error("Failed to log out. Please try again.");
    } finally {
      setLoggingOut(false);
    }
  }

  function closeMobileMenu() {
    setIsMobileMenuOpen(false);
  }

  function isActive(href: string) {
    if (href.includes("#")) return false;
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  const avatar = user.avatarUrl ? (
    <img
      src={user.avatarUrl}
      alt={user.name || "Avatar"}
      className="h-10 w-10 rounded-full object-cover ring-2 ring-[#33A7F5]/30 ring-offset-2 ring-offset-[#09090b]"
    />
  ) : (
    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#33A7F5]/10 text-sm font-bold text-[#33A7F5] ring-2 ring-[#33A7F5]/30 ring-offset-2 ring-offset-[#09090b]">
      {(user.name || user.email || "U")[0]?.toUpperCase()}
    </span>
  );

  function renderNav(collapsed: boolean) {
    return (
      <nav className="flex flex-1 flex-col gap-1 overflow-y-auto">
        {links.map((link) => {
          const active = isActive(link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
              onClick={closeMobileMenu}
              title={collapsed ? link.label : undefined}
              aria-label={link.label}
              className={`flex items-center gap-3 rounded-lg py-2.5 text-sm font-medium transition-colors ${
                collapsed ? "justify-center px-0" : "px-3"
              } ${
                active
                  ? "bg-[#33A7F5] text-white shadow-sm"
                  : "text-gray-300 hover:bg-white/5 hover:text-white"
              }`}
            >
              <link.icon className="h-4 w-4 shrink-0" />
              {!collapsed && <span>{link.label}</span>}
            </Link>
          );
        })}
      </nav>
    );
  }

  function renderUserPanel(collapsed: boolean) {
    return (
      <div className="mt-4 border-t border-white/10 pt-4">
        <div
          className={`flex items-center gap-3 ${
            collapsed ? "justify-center px-0" : "px-1"
          }`}
        >
          {avatar}
          {!collapsed && (
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white">
                {user.name || "User"}
              </p>
              <p className="truncate text-xs text-gray-400">{user.email}</p>
            </div>
          )}
        </div>
        <Link
          href="/api-docs"
          onClick={closeMobileMenu}
          title="API Docs"
          aria-label="API Docs"
          className={`mt-3 flex w-full items-center gap-3 rounded-lg py-2 text-xs font-medium text-gray-500 transition-colors hover:bg-white/5 hover:text-white ${
            collapsed ? "justify-center px-0" : "px-3"
          }`}
        >
          <Code2 className="h-4 w-4 shrink-0" />
          {!collapsed && <span>API Docs</span>}
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          title="Log Out"
          aria-label="Log Out"
          className={`mt-2 flex w-full items-center gap-3 rounded-lg border border-white/10 bg-white/5 py-2.5 text-sm font-medium text-gray-300 transition-colors hover:border-red-400/30 hover:bg-red-500/10 hover:text-red-300 disabled:opacity-50 ${
            collapsed ? "justify-center px-0" : "px-3"
          }`}
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {!collapsed && (
            <span>{loggingOut ? "Logging out..." : "Log Out"}</span>
          )}
        </button>
      </div>
    );
  }

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        aria-label="Primary navigation"
        className={`fixed inset-y-0 left-0 z-50 hidden flex-col overflow-x-hidden border-r border-white/10 bg-[#09090b] p-4 transition-all duration-300 ease-in-out md:flex ${
          isCollapsed ? "w-20" : "w-64"
        }`}
      >
        <div
          className={`mb-6 flex items-center ${
            isCollapsed ? "flex-col gap-3" : "justify-between gap-2"
          }`}
        >
          <Link
            href="/"
            className={`flex items-center gap-2 text-xl font-bold tracking-tight text-white ${
              isCollapsed ? "justify-center" : "px-1"
            }`}
            aria-label="PaySplit home"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-400 to-teal-500 text-sm font-bold text-[#04140d] shadow-[0_0_18px_rgba(16,185,129,0.45)]">
              P
            </span>
            {!isCollapsed && <span>PaySplit</span>}
          </Link>
          <button
            type="button"
            onClick={onToggleCollapsed}
            aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-gray-400 transition-colors hover:bg-white/10 hover:text-white"
          >
            {isCollapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </button>
        </div>
        {renderNav(isCollapsed)}
        {renderUserPanel(isCollapsed)}
      </aside>

      {/* Mobile top bar with hamburger */}
      <div className="fixed inset-x-0 top-0 z-50 flex h-16 items-center justify-between border-b border-white/10 bg-[#09090b] px-4 md:hidden">
        <Link
          href="/"
          className="flex items-center gap-2 text-lg font-bold tracking-tight text-white"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-400 to-teal-500 text-sm font-bold text-[#04140d] shadow-[0_0_18px_rgba(16,185,129,0.45)]">
            P
          </span>
          <span>PaySplit</span>
        </Link>
        <button
          type="button"
          onClick={() => setIsMobileMenuOpen(true)}
          aria-label="Open menu"
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-gray-300 transition-colors hover:text-white"
        >
          <Menu className="h-5 w-5" />
        </button>
      </div>

      {/* Mobile backdrop */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 z-[90] bg-black/60 md:hidden"
          onClick={closeMobileMenu}
          aria-hidden="true"
        />
      )}

      {/* Mobile sidebar (slides in from the left) */}
      <aside
        className={`fixed inset-y-0 left-0 z-[100] flex w-64 flex-col border-r border-white/10 bg-[#09090b] p-4 transition-transform duration-300 ease-in-out md:hidden ${
          isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        aria-label="Navigation menu"
      >
        <div className="mb-6 flex items-center justify-between">
          <span className="text-lg font-bold text-white">Menu</span>
          <button
            type="button"
            onClick={closeMobileMenu}
            aria-label="Close menu"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-gray-400 transition-colors hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        {renderNav(false)}
        {renderUserPanel(false)}
      </aside>
    </>
  );
}
