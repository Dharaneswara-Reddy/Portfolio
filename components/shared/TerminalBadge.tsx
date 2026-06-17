import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function TerminalBadge({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn(
        "mono inline-flex items-center rounded-full border border-slate-800 bg-[#0a0f1a] px-3 py-1 text-xs text-slate-400 light:border-slate-200 light:bg-white light:text-slate-600",
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
}
