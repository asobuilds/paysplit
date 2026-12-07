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
    <div className="min-h-screen bg-background">
      <nav className="border-b border-input bg-background/80 backdrop-blur-md sticky top-0 z-20">
        <div className="flex items-center justify-between px-6 py-3 h-16 max-w-7xl mx-auto">
          <Link
            href="/"
            className="flex items-center gap-2 font-bold text-xl tracking-tight text-foreground"
          >
            <span className="rounded bg-primary px-2 py-0.5 text-xs font-semibold text-primary-foreground">
              P
            </span>
            <span className="font-bold">PaySplit</span>
          </Link>
          <div className="flex items-center gap-6">
            <Link
              href="/"
              className="text-sm font-medium transition-colors hover:text-primary"
            >
              Dashboard
            </Link>
            <Link
              href="/rules"
              className="text-sm font-medium transition-colors hover:text-primary"
            >
              Rules
            </Link>
          </div>
        </div>
      </nav>
      <main className="max-w-6xl mx-auto px-6 py-8 space-y-8">
        {children}
      </main>
    </div>
  );
}
