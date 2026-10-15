"use client";

import { ArrowUpRight, Plus } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { Reveal } from "@/components/motion/Reveal";
import { Pipeline } from "@/components/sections/Pipeline";
import type { Project } from "@/lib/profile";
import { cn } from "@/lib/utils";

export function ProjectCard({ project }: { project: Project }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const panel = useRef<HTMLDivElement>(null);

  // The details stay in the document (for search and find-in-page) but are
  // taken out of the tab order and the accessibility tree while collapsed.
  useEffect(() => {
    if (panel.current) panel.current.inert = !open;
  }, [open]);

  return (
    <article
      aria-labelledby={`${project.id}-title`}
      className="grid gap-10 border-t py-14 first:border-t-0 first:pt-0 md:grid-cols-12 md:gap-x-10 md:py-20"
    >
      <Reveal className="md:col-span-7">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 font-mono text-[11px] uppercase tracking-[0.12em] text-muted">
          <span className="text-accent-text tabular">{project.index}</span>
          <span aria-hidden="true" className="h-px w-6 bg-fg/20" />
          <span className="tabular">{project.period}</span>
          <span aria-hidden="true" className="text-subtle">
            ·
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className={cn(
                "size-1.5 rounded-full",
                project.status === "In progress" ? "bg-accent" : "bg-ok",
              )}
            />
            {project.status}
          </span>
        </div>

        <h3
          id={`${project.id}-title`}
          className="mt-5 text-[clamp(1.85rem,1.4rem+1.5vw,2.6rem)] font-medium leading-[1.06] tracking-[-0.035em]"
        >
          {project.name}
        </h3>
        <p className="mt-2 text-[15px] text-muted">{project.kind}</p>

        <p className="mt-6 max-w-xl text-[17px] leading-relaxed text-fg/85">{project.summary}</p>

        <dl className="mt-8 grid max-w-xl grid-cols-3 border-y">
          {project.metrics.map((metric, i) => (
            <div key={metric.label} className={cn("flex flex-col py-4", i > 0 && "border-l pl-4")}>
              <dt className="order-2 mt-1.5 text-xs text-muted">{metric.label}</dt>
              <dd className="order-1 text-[clamp(1.3rem,1.15rem+0.6vw,1.65rem)] font-medium leading-none tracking-[-0.04em] tabular">
                {metric.value}
              </dd>
            </div>
          ))}
        </dl>

        <ul aria-label="Built with" className="mt-6 flex max-w-xl flex-wrap gap-1.5">
          {project.stack.map((tool) => (
            <li key={tool} className="rounded-full border px-2.5 py-1 font-mono text-[11px] text-muted">
              {tool}
            </li>
          ))}
        </ul>

        <div className="mt-8 flex flex-wrap items-center gap-2">
          {project.links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              target="_blank"
              rel="noreferrer"
              className="btn btn-primary btn-sm"
            >
              {link.label}
              <span className="sr-only"> for {project.name} (opens in a new tab)</span>
              <ArrowUpRight aria-hidden="true" className="nudge-diag size-3.5" strokeWidth={2} />
            </a>
          ))}
          <button
            type="button"
            aria-expanded={open}
            aria-controls={panelId}
            onClick={() => setOpen((value) => !value)}
            className="btn btn-secondary btn-sm"
          >
            <Plus
              aria-hidden="true"
              className={cn(
                "size-3.5 transition-transform duration-500 ease-out-expo",
                open && "rotate-[135deg]",
              )}
              strokeWidth={2}
            />
            How it&apos;s built
          </button>
        </div>

        <div id={panelId} ref={panel} className="disclosure max-w-xl" data-open={open}>
          <div>
            <ul className="space-y-3.5 pt-8">
              {project.highlights.map((highlight) => (
                <li key={highlight} className="relative pl-6 text-[15px] leading-relaxed text-fg/80">
                  <span aria-hidden="true" className="absolute left-0 top-3 h-px w-3 bg-accent" />
                  {highlight}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Reveal>

      <Reveal delay={0.1} className="md:sticky md:top-24 md:col-span-5 md:self-start">
        <Pipeline title={project.pipelineTitle} steps={project.pipeline} />
      </Reveal>
    </article>
  );
}
