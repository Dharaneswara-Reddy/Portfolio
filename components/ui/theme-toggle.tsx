"use client";

import * as React from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { cn } from "@/lib/utils";

function subscribeToClientMount(onStoreChange: () => void) {
  const frameId = window.requestAnimationFrame(onStoreChange);
  return () => window.cancelAnimationFrame(frameId);
}

function getClientSnapshot() {
  return true;
}

function getServerSnapshot() {
  return false;
}

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = React.useSyncExternalStore(
    subscribeToClientMount,
    getClientSnapshot,
    getServerSnapshot,
  );

  const isDark = mounted ? resolvedTheme !== "light" : true;

  return (
    <button
      type="button"
      aria-label="Toggle theme"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className={cn(
        "relative inline-flex h-9 w-[72px] items-center rounded-full border p-1 transition-colors duration-300",
        isDark
          ? "border-zinc-800 bg-zinc-950"
          : "border-zinc-200 bg-white shadow-sm",
      )}
    >
      <span
        className={cn(
          "absolute left-1 top-1 grid size-7 place-items-center rounded-full transition-transform duration-300",
          isDark
            ? "translate-x-0 bg-slate-900 text-blue-300"
            : "translate-x-[36px] bg-slate-100 text-amber-500",
        )}
      >
        {isDark ? <Moon className="size-4" /> : <Sun className="size-4" />}
      </span>
      <span className="grid size-7 place-items-center text-blue-300">
        <Moon className="size-4" />
      </span>
      <span className="ml-auto grid size-7 place-items-center text-amber-500">
        <Sun className="size-4" />
      </span>
    </button>
  );
}
