"use client";

import { useEffect } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("GLOBAL CRASH (caught at root):", error);
  }, [error]);

  function reload() {
    reset();
    // Fallback: a full reload always recovers the server component tree.
    window.location.assign("/");
  }

  return (
    <html lang="en">
      <body
        style={{
          minHeight: "100vh",
          background: "#09090b",
          fontFamily: "var(--font-geist-sans), system-ui, sans-serif",
        }}
      >
        <div className="flex min-h-screen w-full items-center justify-center bg-[#09090b] px-4 py-16">
          <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#121215] p-8 text-center shadow-2xl">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400 to-cyan-400 text-2xl font-black text-black shadow-[0_0_24px_rgba(16,185,129,0.4)]">
              P
            </div>
            <h1 className="mt-5 text-xl font-extrabold tracking-tight text-white">
              PaySplit
            </h1>
            <span className="mx-auto mt-5 flex h-12 w-12 items-center justify-center rounded-2xl border border-red-400/20 bg-red-400/10 text-red-300">
              <AlertTriangle className="h-6 w-6" />
            </span>
            <h2 className="mt-4 text-lg font-bold text-white">
              Something went wrong
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-gray-400">
              An unexpected error interrupted the page. Please reload to
              continue managing your salary splits.
            </p>
            <button
              type="button"
              onClick={reload}
              className="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-400 px-6 text-sm font-bold text-black shadow-[0_0_20px_rgba(16,185,129,0.35)] transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              <RefreshCw className="h-4 w-4" />
              Reload Page
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}
