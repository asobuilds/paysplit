import * as React from "react";

import { cn } from "@/lib/utils";

export type GlassCardProps = React.HTMLAttributes<HTMLDivElement>;

export function GlassCard({ className, children, ...props }: GlassCardProps) {
  return (
    <div
      className={cn(
        "relative rounded-2xl border border-white/10 bg-white/5 shadow-[0_8px_32px_0_rgba(0,0,0,0.35)] backdrop-blur-xl",
        "transition-all duration-300 hover:-translate-y-1 hover:bg-white/10 hover:shadow-[0_16px_48px_0_rgba(0,0,0,0.45)]",
        "before:pointer-events-none before:absolute before:inset-x-0 before:top-0 before:h-px before:bg-gradient-to-r before:from-transparent before:via-white/25 before:to-transparent",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
