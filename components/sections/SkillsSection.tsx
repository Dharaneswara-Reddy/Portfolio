"use client";

import { useEffect, useRef } from "react";
import { chapters, skillGroups } from "@/lib/profile";
import { Chapter, ChapterLabel } from "@/components/shared/Chapter";
import { Reveal, RevealHeading } from "@/components/shared/Reveal";
import { useJourney } from "@/components/space/JourneyProvider";
import { cn } from "@/lib/utils";

export function SkillsSection() {
  const { highlight, openSkill, setOpenSkill, hovered } = useJourney();
  const chapter = chapters[2];
  const rowRefs = useRef(new Map<string, HTMLLIElement>());

  // Selecting a planet in the star system brings its row into view.
  useEffect(() => {
    if (!openSkill) return;
    const row = rowRefs.current.get(openSkill);
    if (!row) return;

    const timer = window.setTimeout(() => {
      row.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }, 420);

    return () => window.clearTimeout(timer);
  }, [openSkill]);

  return (
    <Chapter id={chapter.id} index={2}>
      <div className="w-full max-w-[40rem]">
        <ChapterLabel index={chapter.index} code={chapter.code} />

        <RevealHeading
          id={`${chapter.id}-heading`}
          delay={0.08}
          lines={[{ text: "What I Work With" }]}
          className="mt-7 text-[clamp(2.2rem,5.6vw,4.2rem)] font-bold uppercase leading-[0.95] tracking-[-0.02em] text-slate-50"
        />

        <Reveal delay={0.18} y={18}>
          <p className="mono mt-6 text-[0.62rem] uppercase tracking-[0.26em] text-slate-500">
            Six bodies in orbit — select one here or in the star system
          </p>
        </Reveal>

        <ul data-ui-panel className="mt-10 divide-y divide-slate-100/8">
          {skillGroups.map((group, index) => {
            const isActive = openSkill === group.id;
            const isHovered = hovered?.id === group.id;

            return (
              <li
                key={group.id}
                ref={(node) => {
                  if (node) rowRefs.current.set(group.id, node);
                  else rowRefs.current.delete(group.id);
                }}
              >
                <Reveal delay={0.24 + index * 0.06} y={18}>
                  <button
                    type="button"
                    onClick={() => setOpenSkill(isActive ? null : group.id)}
                    onMouseEnter={() => highlight(group.id)}
                    onMouseLeave={() => highlight(null)}
                    onFocus={() => highlight(group.id)}
                    onBlur={() => highlight(null)}
                    aria-pressed={isActive}
                    className={cn(
                      "w-full border-l py-6 pl-5 text-left transition-colors duration-400 focus-visible:outline-none focus-visible:border-sky-300",
                      isActive || isHovered
                        ? "border-sky-300/80"
                        : "border-transparent hover:border-slate-100/25",
                    )}
                  >
                    <div className="flex items-baseline gap-4">
                      <span className="mono text-[0.58rem] tracking-[0.28em] text-slate-600">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <h3
                        className={cn(
                          "text-lg font-medium transition-colors duration-300",
                          isActive || isHovered ? "text-sky-200" : "text-slate-100",
                        )}
                      >
                        {group.label}
                      </h3>
                      <span className="mono ml-auto text-[0.56rem] uppercase tracking-[0.2em] text-slate-600">
                        Orbit {group.orbit}
                      </span>
                    </div>

                    <p className="mt-2 pl-[2.1rem] text-sm leading-relaxed text-slate-500">
                      {group.summary}
                    </p>

                    {/* Always rendered: the skills stay selectable and findable
                        with the browser's own search. */}
                    <div className="mt-4 flex flex-wrap gap-2 pl-[2.1rem]">
                      {group.skills.map((skill) => (
                        <span
                          key={skill}
                          className={cn(
                            "mono rounded-full border px-3 py-1 text-[0.68rem] transition-colors duration-300",
                            isActive || isHovered
                              ? "border-sky-300/35 text-sky-100/90"
                              : "border-slate-100/12 text-slate-400",
                          )}
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </button>
                </Reveal>
              </li>
            );
          })}
        </ul>
      </div>
    </Chapter>
  );
}
