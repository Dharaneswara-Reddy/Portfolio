"use client";

import { chapters } from "@/lib/profile";
import { useJourney } from "@/components/space/JourneyProvider";
import { cn } from "@/lib/utils";

/**
 * Desktop chapter rail. Buttons rather than anchors, because activating one
 * moves the camera through the scene rather than jumping the document.
 */
export function ChapterRail() {
  const { activeChapter, scrollToChapter } = useJourney();

  return (
    <nav
      aria-label="Journey chapters"
      className="fixed left-6 top-1/2 z-40 hidden -translate-y-1/2 lg:block xl:left-9"
    >
      <ol className="relative flex flex-col gap-7">
        {/* Spine behind the markers. */}
        <span
          aria-hidden="true"
          className="absolute left-[3px] top-1 -z-10 h-[calc(100%-0.5rem)] w-px bg-gradient-to-b from-transparent via-slate-600/45 to-transparent"
        />

        {chapters.map((chapter, index) => {
          const isActive = index === activeChapter;
          const isPast = index < activeChapter;

          return (
            <li key={chapter.id}>
              <button
                type="button"
                onClick={() => scrollToChapter(index)}
                aria-current={isActive ? "step" : undefined}
                className="group flex items-center gap-3 text-left focus-visible:outline-none"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "relative grid size-[7px] shrink-0 place-items-center rounded-full border transition-all duration-500",
                    isActive
                      ? "border-sky-300 bg-sky-300 shadow-[0_0_14px_rgba(125,211,252,0.9)]"
                      : isPast
                        ? "border-slate-500 bg-slate-500"
                        : "border-slate-600 bg-transparent group-hover:border-slate-400",
                  )}
                />
                <span className="flex flex-col leading-none">
                  <span
                    className={cn(
                      "mono text-[0.6rem] tracking-[0.3em] transition-colors duration-300",
                      isActive ? "text-sky-300" : "text-slate-600 group-hover:text-slate-400",
                    )}
                  >
                    {chapter.index}
                  </span>
                  <span
                    className={cn(
                      "mono mt-1.5 text-[0.66rem] uppercase tracking-[0.22em] transition-all duration-300 group-focus-visible:text-sky-200",
                      isActive
                        ? "text-slate-100"
                        : "text-slate-600 group-hover:text-slate-300",
                    )}
                  >
                    {chapter.label}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
