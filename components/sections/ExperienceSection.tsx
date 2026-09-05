"use client";

import { ArrowUpRight } from "lucide-react";
import { achievements, chapters, stationModules } from "@/lib/profile";
import { Chapter, ChapterLabel } from "@/components/shared/Chapter";
import { Reveal, RevealHeading } from "@/components/shared/Reveal";
import { useJourney } from "@/components/space/JourneyProvider";
import { cn } from "@/lib/utils";

export function ExperienceSection() {
  const { highlight, hovered } = useJourney();
  const chapter = chapters[4];

  return (
    <Chapter id={chapter.id} index={4} minHeight="min-h-[115vh]">
      <div className="w-full max-w-[40rem]">
        <ChapterLabel index={chapter.index} code={chapter.code} />

        <RevealHeading
          id={`${chapter.id}-heading`}
          delay={0.08}
          lines={[{ text: "Beyond the Code" }]}
          className="mt-7 text-[clamp(2.2rem,5.6vw,4.2rem)] font-bold uppercase leading-[0.95] tracking-[-0.02em] text-slate-50"
        />

        <Reveal delay={0.18} y={18}>
          <p className="mono mt-6 text-[0.62rem] uppercase tracking-[0.26em] text-slate-500">
            Docked modules — leadership & education
          </p>
        </Reveal>

        {/* The rule down the left is the orbital trajectory the modules dock to. */}
        <ol data-ui-panel className="relative mt-12 space-y-12">
          <span
            aria-hidden="true"
            className="absolute bottom-4 left-[3px] top-2 w-px bg-gradient-to-b from-sky-400/45 via-slate-100/12 to-transparent"
          />

          {stationModules.map((module, index) => {
            const isHovered = hovered?.id === module.id;

            return (
              <li key={module.id} className="relative pl-9">
                <Reveal delay={0.22 + index * 0.09} y={22}>
                  <div
                    onMouseEnter={() => highlight(module.id)}
                    onMouseLeave={() => highlight(null)}
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        "absolute left-0 top-2 size-[7px] rounded-full border transition-all duration-400",
                        isHovered
                          ? "border-sky-300 bg-sky-300 shadow-[0_0_14px_rgba(125,211,252,0.85)]"
                          : "border-slate-500 bg-[#03050f]",
                      )}
                    />

                    <div className="mono flex flex-wrap items-center gap-x-4 gap-y-1 text-[0.58rem] uppercase tracking-[0.26em]">
                      <span className="text-sky-300/85">{module.kind}</span>
                      <span aria-hidden="true" className="h-2.5 w-px bg-slate-700" />
                      <span className="text-slate-500">{module.year}</span>
                    </div>

                    <h3
                      className={cn(
                        "mt-3 text-xl font-medium transition-colors duration-300",
                        isHovered ? "text-sky-200" : "text-slate-100",
                      )}
                    >
                      {module.title}
                    </h3>

                    <p className="mt-1.5 text-sm text-slate-300">{module.subtitle}</p>
                    <p className="mono mt-1 text-[0.66rem] text-slate-500">
                      {module.place}
                    </p>

                    <ul className="mt-5 space-y-2.5">
                      {module.points.map((point) => (
                        <li
                          key={point}
                          className="flex gap-3 text-sm leading-relaxed text-slate-400"
                        >
                          <span
                            aria-hidden="true"
                            className="mono mt-[0.3rem] text-[0.6rem] text-sky-400/70"
                          >
                            —
                          </span>
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>

                    {"link" in module && module.link ? (
                      <a
                        href={module.link.href}
                        target="_blank"
                        rel="noreferrer"
                        className="mono mt-4 inline-flex items-center gap-1.5 text-[0.62rem] uppercase tracking-[0.22em] text-sky-300/90 transition-colors hover:text-sky-200 focus-visible:outline-none focus-visible:text-sky-200"
                      >
                        {module.link.label}
                        <ArrowUpRight className="size-3" />
                      </a>
                    ) : null}
                  </div>
                </Reveal>
              </li>
            );
          })}
        </ol>

        <Reveal delay={0.2} y={22} className="mt-16">
          <h3 className="mono text-[0.62rem] uppercase tracking-[0.26em] text-slate-500">
            Achievements &amp; Certifications
          </h3>

          <ul data-ui-panel className="mt-6 divide-y divide-slate-100/10 border-y border-slate-100/10">
            {achievements.map((item) => (
              <li key={item.id} className="py-4">
                <p className="text-sm font-medium text-slate-100">{item.title}</p>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-400">
                  {item.detail}
                </p>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </Chapter>
  );
}
