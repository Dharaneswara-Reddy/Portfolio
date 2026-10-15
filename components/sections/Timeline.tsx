"use client";

import { motion, useInView, useScroll, useSpring } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { useRef } from "react";
import { Reveal } from "@/components/motion/Reveal";
import type { ExperienceItem } from "@/lib/profile";
import { cn } from "@/lib/utils";

/*
 * Rail geometry: the date column is 13rem wide on desktop and the rail runs
 * down its right edge; on mobile it runs down the left edge. Nodes are 11px,
 * so their centres sit 5.5px in from wherever the rail is.
 */
const rail = "left-[5px] md:left-[calc(13rem+5px)]";

export function Timeline({ items }: { items: ExperienceItem[] }) {
  const list = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: list, offset: ["start 75%", "end 55%"] });
  const fill = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 });

  return (
    <ol ref={list} className="relative">
      <span aria-hidden="true" className={cn("absolute bottom-3 top-3 w-px bg-fg/10", rail)} />
      <motion.span
        aria-hidden="true"
        style={{ scaleY: fill }}
        className={cn("absolute bottom-3 top-3 w-px origin-top bg-accent", rail)}
      />
      {items.map((item) => (
        <Entry key={item.id} item={item} />
      ))}
    </ol>
  );
}

function Entry({ item }: { item: ExperienceItem }) {
  const ref = useRef<HTMLLIElement>(null);
  const reached = useInView(ref, { once: true, margin: "0px 0px -45% 0px" });

  return (
    <li ref={ref} className="relative grid pb-16 last:pb-0 md:grid-cols-[13rem_1fr] md:pb-20">
      <span
        aria-hidden="true"
        className={cn(
          "absolute left-0 top-[2.5px] size-[11px] rounded-full border-2 border-bg transition-[background-color,box-shadow] duration-700 ease-out-expo md:left-[13rem] md:top-[12.5px]",
          reached ? "bg-accent shadow-[0_0_0_4px_rgb(var(--accent)/0.16)]" : "bg-fg/25",
        )}
      />

      <Reveal className="pl-8 md:pl-0 md:pr-8 md:pt-[10px]">
        <p className="font-mono text-xs uppercase tracking-[0.12em] text-fg tabular">{item.period}</p>
        <p className="mt-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-muted">{item.kind}</p>
      </Reveal>

      <Reveal delay={0.08} className="mt-4 pl-8 md:mt-0 md:pl-12">
        <h3 className="text-[clamp(1.3rem,1.15rem+0.6vw,1.65rem)] font-medium leading-snug tracking-[-0.025em]">
          {item.title}
        </h3>
        <p className="mt-1.5 text-[15px] text-muted">
          <span className="text-fg">{item.org}</span>
          <span aria-hidden="true" className="mx-2 text-subtle">
            ·
          </span>
          <span className="sr-only">, </span>
          {item.note}
        </p>

        <ul className="mt-5 max-w-2xl space-y-3">
          {item.points.map((point) => (
            <li key={point} className="relative pl-6 text-[15px] leading-relaxed text-fg/80">
              <span aria-hidden="true" className="absolute left-0 top-3 h-px w-3 bg-fg/30" />
              {point}
            </li>
          ))}
        </ul>

        {item.tags ? (
          <ul aria-label="Stack" className="mt-5 flex flex-wrap gap-1.5">
            {item.tags.map((tag) => (
              <li key={tag} className="rounded-full border px-2.5 py-1 font-mono text-[11px] text-muted">
                {tag}
              </li>
            ))}
          </ul>
        ) : null}

        {item.link ? (
          <a
            href={item.link.href}
            target="_blank"
            rel="noreferrer"
            className="line-trigger mt-6 inline-flex items-center gap-1.5 text-[15px] font-medium text-accent-text"
          >
            <span className="link-line">{item.link.label}</span>
            <ArrowUpRight aria-hidden="true" className="nudge-diag size-4" strokeWidth={2} />
          </a>
        ) : null}
      </Reveal>
    </li>
  );
}
