import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function GlowCard({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-slate-800 bg-[#0f1420] transition-all duration-300 hover:border-blue-500/30 hover:shadow-blue-glow light:border-slate-200 light:bg-white",
        className,
      )}
      {...props}
    />
  );
}
