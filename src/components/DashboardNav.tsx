"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { ArrowLeft, LogOut, Menu, User, X, LayoutDashboard, Zap, Wallet, Users } from "lucide-react";
import { toast } from "sonner";

const navLinks = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/rules", label: "Rules", icon: Zap },
  { href: "/savings", label: "Wallets", icon: Wallet },
  { href: "/beneficiaries", label: "Beneficiaries", icon: Users },
];

interface DashboardNavProps {
  user?: { name: string; avatarUrl: string };
}

export function DashboardNav({ user }: DashboardNavProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [loggingOut, setLoggingOut] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const showBack = pathname !== "/";
  const isLoggedIn =
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/rules") ||
    pathname.startsWith("/savings") ||
    pathname.startsWith("/beneficiaries") ||
    pathname.startsWith("/me");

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

  return (
    <>
      <nav className="fixed top-0 left-0 z-50 w-full bg-[#09090b]/80 backdrop-blur-md border-b border-white/5">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          {/* Left: Back + Logo */}
          <div className="flex items-center gap-4">
            {showBack && (
              <button
                type="button"
                onClick={() => router.back()}
                aria-label="Go back"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-gray-400 transition-colors hover:border-white/20 hover:text-white"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
            )}
            <Link
              href="/"
              className="flex items-center gap-2 text-xl font-bold tracking-tight text-white"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-400 to-teal-500 text-sm font-bold text-[#04140d] shadow-[0_0_18px_rgba(16,185,129,0.45)]">
                P
              </span>
              <span className="hidden sm:inline">PaySplit</span>
            </Link>
          </div>

          {/* Right: Desktop Links + Logout */}
          <div className="hidden sm:flex items-center gap-4 sm:gap-6">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-lg px-3 py-2 text-sm font-medium text-gray-300 transition-colors hover:bg-white/5 hover:text-white"
              >
                {link.label}
              </Link>
            ))}

            {isLoggedIn && (
              <Link
                href="/me"
                aria-label="Me"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-white/5 overflow-hidden transition-colors hover:border-emerald-400/40"
              >
                {user?.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt="Avatar"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <User className="h-4 w-4 text-gray-400" />
                )}
              </Link>
            )}

            {isLoggedIn && (
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-red-400 transition-colors hover:text-red-300 disabled:opacity-50"
              >
                <LogOut className="h-4 w-4" />
                <span>Log Out</span>
              </button>
            )}
          </div>

          {/* Mobile Hamburger Button */}
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(true)}
            aria-label="Open menu"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-gray-300 transition-colors hover:text-white sm:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </nav>

      {/* Mobile Backdrop */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 z-[90] bg-black/60 backdrop-blur-sm sm:hidden"
          onClick={closeMobileMenu}
          aria-hidden="true"
        />
      )}

      {/* Mobile Sidebar */}
      <aside
        className={`fixed inset-y-0 right-0 z-[100] w-64 bg-[#09090b] border-l border-white/10 p-6 transition-transform duration-300 ease-in-out sm:hidden ${
          isMobileMenuOpen ? "translate-x-0" : "translate-x-full"
        }`}
        aria-label="Navigation menu"
      >
        <div className="flex items-center justify-between mb-8">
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

        <div className="flex flex-col gap-1">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={closeMobileMenu}
              className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-gray-300 transition-colors hover:bg-white/5 hover:text-white"
            >
              <link.icon className="h-4 w-4" />
              {link.label}
            </Link>
          ))}

          {isLoggedIn && (
            <Link
              href="/me"
              onClick={closeMobileMenu}
              className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-gray-300 transition-colors hover:bg-white/5 hover:text-white"
            >
              {user?.avatarUrl ? (
                <img src={user.avatarUrl} alt="" className="h-5 w-5 rounded-full object-cover" />
              ) : (
                <User className="h-4 w-4" />
              )}
              {user?.name || "Me"}
            </Link>
          )}
        </div>

        {isLoggedIn && (
          <div className="mt-8 border-t border-white/10 pt-6">
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-red-400 transition-colors hover:bg-red-500/10 hover:text-red-300 disabled:opacity-50"
            >
              <LogOut className="h-4 w-4" />
              Log Out
            </button>
          </div>
        )}
      </aside>
    </>
  );
}
