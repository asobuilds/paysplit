import * as React from "react";

import { cn } from "@/lib/utils";

export type GlassCardProps = React.HTMLAttributes<HTMLDivElement>;

export function GlassCard({ className, children, ...props }: GlassCardProps) {
  return (
    <div
      className={cn("backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl shadow-lg", className)}
      {...props}
    >
      {children}
    </div>
  );
}