"use client";

import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { chapters, profile } from "@/lib/profile";
import { useJourney } from "@/components/space/JourneyProvider";
import { GradeToggle } from "@/components/ui/grade-toggle";
import { cn } from "@/lib/utils";

export function Navbar() {
  const { activeChapter, scrollToChapter } = useJourney();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the mobile sheet on Escape, and stop the page scrolling behind it.
  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  const go = (index: number) => {
    setIsOpen(false);
    scrollToChapter(index);
  };

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-colors duration-500",
        isScrolled
          ? "border-b border-slate-100/10 bg-[#03050f]/72 backdrop-blur-xl"
          : "border-b border-transparent",
      )}
    >
      <nav
        aria-label="Primary"
        className="mx-auto flex h-16 max-w-[100rem] items-center justify-between px-5 sm:px-8"
      >
        <button
          type="button"
          onClick={() => go(0)}
          className="group flex items-center gap-2.5 rounded-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-sky-400/70 focus-visible:ring-offset-4 focus-visible:ring-offset-transparent"
          aria-label={`${profile.name} — return to start`}
        >
          <span className="text-base font-semibold tracking-[0.14em] text-slate-100">
            {profile.initials}
          </span>
          <span className="mono hidden text-[0.58rem] uppercase tracking-[0.26em] text-slate-500 transition-colors group-hover:text-slate-400 sm:block">
            Interstellar Portfolio
          </span>
        </button>

        <div className="hidden items-center gap-9 md:flex">
          {chapters.slice(1).map((chapter, offset) => {
            const index = offset + 1;
            return (
              <button
                key={chapter.id}
                type="button"
                onClick={() => go(index)}
                aria-current={activeChapter === index ? "true" : undefined}
                className={cn(
                  "relative text-[0.82rem] transition-colors duration-300 focus-visible:outline-none focus-visible:text-sky-200",
                  activeChapter === index
                    ? "text-slate-100"
                    : "text-slate-500 hover:text-slate-200",
                )}
              >
                {chapter.label}
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute -bottom-2 left-0 h-px w-full origin-left bg-sky-300/80 transition-transform duration-500",
                    activeChapter === index ? "scale-x-100" : "scale-x-0",
                  )}
                />
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <GradeToggle />
          <button
            type="button"
            aria-label={isOpen ? "Close menu" : "Open menu"}
            aria-expanded={isOpen}
            aria-controls="mobile-navigation"
            onClick={() => setIsOpen((value) => !value)}
            className="grid size-10 place-items-center rounded-full border border-slate-100/12 text-slate-300 transition-colors hover:border-sky-300/40 hover:text-sky-200 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-sky-400/70 md:hidden"
          >
            {isOpen ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </div>
      </nav>

      <div
        id="mobile-navigation"
        className={cn(
          "grid overflow-hidden border-t border-slate-100/8 bg-[#03050f]/95 backdrop-blur-xl transition-[grid-template-rows] duration-400 md:hidden",
          isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
        )}
      >
        <div className="min-h-0">
          <ol className="flex flex-col px-5 py-3">
            {chapters.map((chapter, index) => (
              <li key={chapter.id}>
                <button
                  type="button"
                  onClick={() => go(index)}
                  tabIndex={isOpen ? 0 : -1}
                  className="flex w-full items-baseline gap-4 border-b border-slate-100/6 py-3.5 text-left last:border-0 focus-visible:outline-none focus-visible:text-sky-200"
                >
                  <span
                    className={cn(
                      "mono text-[0.6rem] tracking-[0.28em]",
                      activeChapter === index ? "text-sky-300" : "text-slate-600",
                    )}
                  >
                    {chapter.index}
                  </span>
                  <span
                    className={cn(
                      "text-sm",
                      activeChapter === index ? "text-slate-100" : "text-slate-400",
                    )}
                  >
                    {chapter.label}
                  </span>
                  <span className="mono ml-auto text-[0.56rem] uppercase tracking-[0.2em] text-slate-600">
                    {chapter.code}
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </header>
  );
}
