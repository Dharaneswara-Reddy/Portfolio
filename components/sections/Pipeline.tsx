"use client";

import { useInView } from "framer-motion";
import { useRef, type CSSProperties } from "react";
import type { PipelineStep } from "@/lib/profile";

/**
 * A project's architecture as a vertical trace. While it is on screen a pulse
 * walks from stage to stage, lighting each node as it arrives (globals.css).
 */
export function Pipeline({ title, steps }: { title: string; steps: PipelineStep[] }) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { margin: "-10% 0px -10% 0px" });

  return (
    <figure
      ref={ref}
      data-play={inView ? "" : undefined}
      className="pipeline rounded-2xl border bg-surface p-5 shadow-[0_1px_2px_rgb(var(--shadow)/0.04)] sm:p-6"
    >
      <figcaption className="flex items-center justify-between gap-4 border-b border-dashed border-fg/[0.12] pb-4">
        <span className="eyebrow">{title}</span>
        <span
          aria-hidden="true"
          className="flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-[0.12em] text-subtle"
        >
          <span className="size-1.5 rounded-full bg-accent" />
          Trace
        </span>
      </figcaption>
      <ol className="mt-3">
        {steps.map((step, i) => (
          <li key={step.label} className="pipeline-step" style={{ "--i": i } as CSSProperties}>
            <span aria-hidden="true" className="pipeline-node" />
            {i < steps.length - 1 ? <span aria-hidden="true" className="pipeline-pulse" /> : null}
            <p className="pipeline-label text-[15px] font-medium leading-[22px] tracking-[-0.01em]">
              {step.label}
            </p>
            <p className="text-[13px] leading-snug text-muted">{step.note}</p>
          </li>
        ))}
      </ol>
    </figure>
  );
}
