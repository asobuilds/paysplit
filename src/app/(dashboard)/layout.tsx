import Link from "next/link";

export const metadata = {
  title: "PaySplit Dashboard",
  description: "Manage your salary splits and pay cycles.",
};

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="dark relative min-h-screen overflow-hidden bg-[#070b14] font-sans text-white">
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute -top-48 left-1/4 h-[520px] w-[520px] rounded-full bg-purple-600/10 blur-[130px]" />
        <div className="absolute right-0 top-1/3 h-[460px] w-[460px] rounded-full bg-emerald-500/10 blur-[130px]" />
        <div className="absolute bottom-0 left-0 h-[420px] w-[420px] rounded-full bg-sky-500/10 blur-[130px]" />
      </div>

      <nav className="sticky top-0 z-20 border-b border-white/10 bg-white/[0.03] backdrop-blur-xl">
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
              href="/"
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
          </div>
        </div>
      </nav>

      <main className="relative mx-auto max-w-6xl px-6 py-10">{children}</main>
    </div>
  );
}
