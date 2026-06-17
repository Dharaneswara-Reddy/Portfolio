"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { profile, navLinks } from "@/lib/profile";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/ui/theme-toggle";

export function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <motion.header
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: [0.25, 0.1, 0.25, 1] }}
      className={cn(
        "fixed inset-x-0 top-0 z-50 border-b border-slate-800/70 bg-[#080b12]/80 backdrop-blur-md transition-shadow duration-300 light:border-slate-200/80 light:bg-white/80",
        isScrolled && "shadow-[0_18px_50px_rgba(2,6,23,0.18)]",
      )}
    >
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <a href="#home" className="group flex items-center gap-3">
          <span className="relative flex size-3">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-60" />
            <span className="relative inline-flex size-3 rounded-full bg-emerald-400 shadow-green-glow" />
          </span>
          <span className="mono text-sm font-semibold text-blue-400 sm:text-base">
            {profile.initials}
          </span>
        </a>

        <div className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-slate-400 transition-colors hover:text-blue-300 light:text-slate-600 light:hover:text-blue-600"
            >
              {link.label}
            </a>
          ))}
        </div>

        <div className="hidden items-center gap-3 md:flex">
          <ThemeToggle />
        </div>

        <div className="flex items-center gap-3 md:hidden">
          <ThemeToggle />
          <button
            type="button"
            aria-label="Toggle navigation menu"
            onClick={() => setIsOpen((value) => !value)}
            className="grid size-10 place-items-center rounded-full border border-slate-800 bg-slate-950/40 text-slate-200 light:border-slate-200 light:bg-white light:text-slate-900"
          >
            {isOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </nav>

      <div
        className={cn(
          "grid overflow-hidden border-t border-slate-800/70 bg-[#080b12]/95 transition-[grid-template-rows] duration-300 light:border-slate-200 light:bg-white/95 md:hidden",
          isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
        )}
      >
        <div className="min-h-0">
          <div className="mx-auto flex max-w-7xl flex-col px-4 py-4">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setIsOpen(false)}
                className="rounded-lg px-2 py-3 text-sm font-medium text-slate-300 hover:bg-blue-500/10 hover:text-blue-300 light:text-slate-700 light:hover:text-blue-600"
              >
                {link.label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </motion.header>
  );
}
