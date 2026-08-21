"use client";

import { useEffect, useRef } from "react";
import { ArrowUpRight, Minus, Plus } from "lucide-react";
import { chapters, projects } from "@/lib/profile";
import { Chapter, ChapterLabel } from "@/components/shared/Chapter";
import { Reveal, RevealHeading } from "@/components/shared/Reveal";
import { useJourney } from "@/components/space/JourneyProvider";
import { cn } from "@/lib/utils";

const STATUS_TONE: Record<string, string> = {
  amber: "border-amber-300/35 text-amber-200/90",
  green: "border-emerald-300/35 text-emerald-200/90",
  blue: "border-sky-300/35 text-sky-200/90",
};

export function ProjectsSection() {
  const { highlight, openProject, setOpenProject, hovered } = useJourney();
  const chapter = chapters[3];
  const rowRefs = useRef(new Map<string, HTMLLIElement>());

  // Selecting a project planet scrolls its entry into view once the camera
  // has had a moment to arrive.
  useEffect(() => {
    if (!openProject) return;
    const row = rowRefs.current.get(openProject);
    if (!row) return;

    const timer = window.setTimeout(() => {
      row.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }, 420);

    return () => window.clearTimeout(timer);
  }, [openProject]);

  return (
    <Chapter id={chapter.id} index={3} minHeight="min-h-[130vh]">
      <div className="w-full max-w-[42rem]">
        <ChapterLabel index={chapter.index} code={chapter.code} />

        <RevealHeading
          id={`${chapter.id}-heading`}
          delay={0.08}
          lines={[{ text: "What I've Built" }]}
          className="mt-7 text-[clamp(2.2rem,5.6vw,4.2rem)] font-bold uppercase leading-[0.95] tracking-[-0.02em] text-slate-50"
        />

        <Reveal delay={0.18} y={18}>
          <p className="mono mt-6 text-[0.62rem] uppercase tracking-[0.26em] text-slate-500">
            Systems · Pipelines · Products
          </p>
        </Reveal>

        <ul data-ui-panel className="mt-10 border-t border-slate-100/10">
          {projects.map((project, index) => {
            const isOpen = openProject === project.id;
            const isHovered = hovered?.id === project.id;
            const panelId = `${project.id}-panel`;

            return (
              <li
                key={project.id}
                ref={(node) => {
                  if (node) rowRefs.current.set(project.id, node);
                  else rowRefs.current.delete(project.id);
                }}
                className="border-b border-slate-100/10"
              >
                <Reveal delay={0.22 + index * 0.07} y={18}>
                  <div
                    onMouseEnter={() => highlight(project.id)}
                    onMouseLeave={() => highlight(null)}
                    className={cn(
                      "border-l py-7 pl-5 transition-colors duration-400",
                      isOpen || isHovered
                        ? "border-sky-300/80"
                        : "border-transparent hover:border-slate-100/25",
                    )}
                  >
                    <div className="flex items-start gap-4">
                      <span className="mono pt-1.5 text-[0.58rem] tracking-[0.28em] text-slate-600">
                        {project.number}
                      </span>

                      <div className="min-w-0 flex-1">
                        <h3
                          className={cn(
                            "text-lg font-medium leading-snug transition-colors duration-300 sm:text-xl",
                            isOpen || isHovered ? "text-sky-200" : "text-slate-100",
                          )}
                        >
                          {project.title}
                        </h3>

                        <p className="mt-2 max-w-lg text-sm leading-relaxed text-slate-400">
                          {project.tagline}
                        </p>

                        <div className="mt-4 flex flex-wrap items-center gap-2">
                          <span
                            className={cn(
                              "mono rounded-full border px-3 py-1 text-[0.6rem] uppercase tracking-[0.16em]",
                              STATUS_TONE[project.statusTone],
                            )}
                          >
                            {project.status}
                          </span>
                          <span className="mono text-[0.6rem] uppercase tracking-[0.2em] text-slate-600">
                            {project.period}
                          </span>
                        </div>

                        <div className="mt-4 flex flex-wrap gap-2">
                          {project.tech.map((tech) => (
                            <span
                              key={tech}
                              className={cn(
                                "mono rounded-full border px-2.5 py-1 text-[0.64rem] transition-colors duration-300",
                                isOpen || isHovered
                                  ? "border-sky-300/30 text-sky-100/85"
                                  : "border-slate-100/12 text-slate-400",
                              )}
                            >
                              {tech}
                            </span>
                          ))}
                        </div>

                        <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
                          <button
                            type="button"
                            onClick={() => setOpenProject(isOpen ? null : project.id)}
                            aria-expanded={isOpen}
                            aria-controls={panelId}
                            className="mono inline-flex items-center gap-2 text-[0.64rem] uppercase tracking-[0.22em] text-slate-400 transition-colors hover:text-sky-200 focus-visible:outline-none focus-visible:text-sky-200"
                          >
                            {isOpen ? (
                              <Minus className="size-3" />
                            ) : (
                              <Plus className="size-3" />
                            )}
                            {isOpen ? "Hide details" : "Mission details"}
                          </button>

                          {/* Links stay in the summary so they are always
                              reachable, open or closed. */}
                          {project.links.map((link) => (
                            <a
                              key={link.href}
                              href={link.href}
                              target="_blank"
                              rel="noreferrer"
                              className="mono inline-flex items-center gap-1.5 text-[0.64rem] uppercase tracking-[0.22em] text-sky-300/90 transition-colors hover:text-sky-200 focus-visible:outline-none focus-visible:text-sky-200"
                            >
                              {link.label}
                              <ArrowUpRight className="size-3" />
                            </a>
                          ))}
                        </div>

                        <div
                          id={panelId}
                          className={cn(
                            "grid transition-[grid-template-rows,opacity] duration-500 ease-out",
                            isOpen
                              ? "mt-6 grid-rows-[1fr] opacity-100"
                              : "grid-rows-[0fr] opacity-0",
                          )}
                        >
                          <div className="min-h-0 overflow-hidden">
                            <div className="border-l border-slate-100/10 pl-5">
                              <ul className="space-y-3">
                                {project.points.map((point) => (
                                  <li
                                    key={point}
                                    className="flex gap-3 text-sm leading-relaxed text-slate-400"
                                  >
                                    <span
                                      aria-hidden="true"
                                      className="mono mt-[0.35rem] text-[0.6rem] text-sky-400/70"
                                    >
                                      —
                                    </span>
                                    <span>{point}</span>
                                  </li>
                                ))}
                              </ul>

                              <dl className="mt-6 flex flex-wrap gap-x-10 gap-y-4">
                                {project.metrics.map((metric) => (
                                  <div key={metric.label}>
                                    <dd className="text-base font-medium text-slate-100">
                                      {metric.value}
                                    </dd>
                                    <dt className="mono mt-1 text-[0.56rem] uppercase tracking-[0.22em] text-slate-500">
                                      {metric.label}
                                    </dt>
                                  </div>
                                ))}
                              </dl>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </Reveal>
              </li>
            );
          })}
        </ul>
      </div>
    </Chapter>
  );
}
