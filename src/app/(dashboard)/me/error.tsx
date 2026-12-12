"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

export function ErrorBoundary() {
  const [didCatch, setDidCatch] = useState(false);

  useEffect(() => {
    console.error("ME PAGE ERROR:", didCatch);
  }, [didCatch]);

  if (!didCatch) {
    return null;
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#09090b]">
      <div className="bg-[#121212] border border-white/10 rounded-2xl p-8 text-center shadow-sm">
        <h2 className="text-xl font-bold text-white mb-4">Something went wrong</h2>
        <p className="text-gray-300 mb-6">
          An error occurred on the me page. The error has been logged to the console.
        </p>
        <Button
          onClick={() => setDidCatch(false)}
          className="mt-4">
          Try Again
        </Button>
      </div>
    </div>
  );
}