import Link from "next/link";

export const metadata = {
  title: "Sign in to PaySplit",
  description: "Sign in to manage your automated salary splits.",
};

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="dark relative min-h-screen overflow-hidden bg-[#070b14] font-sans text-white">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-32 left-1/4 h-96 w-96 rounded-full bg-emerald-500/20 blur-[100px]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute bottom-0 right-0 h-96 w-96 rounded-full bg-purple-500/20 blur-[100px]"
      />

      <header className="relative z-10 px-6 py-6">
        <Link
          href="/"
          className="mx-auto flex w-fit items-center gap-2 text-lg font-bold tracking-tight text-white"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-400 to-teal-500 text-sm font-bold text-[#04140d] shadow-[0_0_18px_rgba(16,185,129,0.45)]">
            P
          </span>
          <span>PaySplit</span>
        </Link>
      </header>

      <main className="relative z-10 flex min-h-[calc(100vh-160px)] items-center justify-center px-6 pb-16">
        <div className="w-full max-w-md">{children}</div>
      </main>

      <footer className="relative z-10 px-6 pb-6 text-center text-xs text-gray-600">
        PaySplit © 2026. Automated salary routing.
      </footer>
    </div>
  );
}
