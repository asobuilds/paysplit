import Link from "next/link";

export default function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background">
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[#181f2e] border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <a href="/"
            className="text-2xl font-bold text-white tracking-wider"
          >
            PaySplit
          </a>
          <div className="flex items-center gap-4">
            <a
              href="/learn-more"
              className="text-zinc-300 hover:text-emerald-400 transition-colors"
            >
              Learn More
            </a>
            <a
              href="/signup"
              className="text-zinc-300 hover:text-emerald-400 transition-colors"
            >
              Get Started
            </a>
          </div>
        </div>
      </nav>

      <div className="mt-16">
        {children}
      </div>
    </div>
  );
}