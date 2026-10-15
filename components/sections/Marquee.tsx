"use client";

import {
  useAnimationFrame,
  useReducedMotion,
  useScroll,
  useVelocity,
} from "framer-motion";
import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { BrandMark } from "@/components/ui/BrandMark";
import { brandIcons, type BrandSlug } from "@/lib/brand-icons";
import type { MarqueeRowData } from "@/lib/profile";
import { cn } from "@/lib/utils";

/** Copies of each row laid end to end, enough to cover a 4K-wide screen. */
const COPIES = 3;

// Wordmarks need more room than square glyphs to read at the same weight.
const markSize: Partial<Record<BrandSlug, string>> = {
  aws: "size-8 md:size-9",
};

export function Marquee({ rows }: { rows: MarqueeRowData[] }) {
  const [paused, setPaused] = useState(false);

  return (
    <div>
      <div className="space-y-3 md:space-y-4">
        {rows.map((row, i) => (
          <MarqueeRow key={row.label} row={row} paused={paused} speed={i % 2 === 0 ? 36 : 42} />
        ))}
      </div>
      <div className="page mt-6 flex justify-end motion-reduce:hidden">
        <button
          type="button"
          onClick={() => setPaused((value) => !value)}
          aria-pressed={paused}
          className="btn btn-secondary btn-sm min-w-[9.5rem]"
        >
          <span aria-hidden="true" className="relative size-3.5">
            <Pause
              className={cn(
                "absolute inset-0 size-3.5 transition-[opacity,transform] duration-300 ease-out-expo",
                paused ? "scale-50 opacity-0" : "scale-100 opacity-100",
              )}
              strokeWidth={2}
            />
            <Play
              className={cn(
                "absolute inset-0 size-3.5 transition-[opacity,transform] duration-300 ease-out-expo",
                paused ? "scale-100 opacity-100" : "scale-50 opacity-0",
              )}
              strokeWidth={2}
            />
          </span>
          {paused ? "Resume motion" : "Pause motion"}
        </button>
      </div>
    </div>
  );
}

type MarqueeRowProps = {
  row: MarqueeRowData;
  paused: boolean;
  /** Cruising speed in pixels per second. */
  speed: number;
};

/**
 * One endless row. Driven per frame rather than by a CSS keyframe so its
 * speed can change smoothly: it eases to a crawl under the mouse, stops when
 * paused, and borrows momentum from the page's scroll velocity.
 */
function MarqueeRow({ row, paused, speed }: MarqueeRowProps) {
  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const firstCopy = useRef<HTMLUListElement>(null);

  const offset = useRef(0);
  const copyWidth = useRef(0);
  const throttle = useRef(1);
  const boost = useRef(0);
  const hovering = useRef(false);
  const onScreen = useRef(false);

  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const direction = row.direction === "left" ? -1 : 1;

  useEffect(() => {
    const copy = firstCopy.current;
    const host = viewport.current;
    if (!copy || !host) return;

    const measure = () => {
      copyWidth.current = copy.offsetWidth;
    };
    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(copy);

    // No work at all while the row is offscreen.
    const visibility = new IntersectionObserver(([entry]) => {
      onScreen.current = entry.isIntersecting;
    });
    visibility.observe(host);

    return () => {
      resize.disconnect();
      visibility.disconnect();
    };
  }, []);

  useAnimationFrame((_, delta) => {
    const el = track.current;
    const width = copyWidth.current;
    if (!el || !width || !onScreen.current || reduce) return;

    // Clamp so a backgrounded tab does not jump the row on return.
    const dt = Math.min(delta, 64) / 1000;

    const target = paused ? 0 : hovering.current ? 0.15 : 1;
    throttle.current += (target - throttle.current) * Math.min(1, dt * 4);

    const scrollBoost = Math.min(Math.abs(scrollVelocity.get()) / 900, 3);
    boost.current += (scrollBoost - boost.current) * Math.min(1, dt * 5);

    offset.current += direction * speed * throttle.current * (1 + boost.current) * dt;
    // Wrap within one copy's width; the copies are identical, so it is seamless.
    offset.current %= width;
    if (offset.current > 0) offset.current -= width;

    el.style.transform = `translate3d(${offset.current.toFixed(2)}px, 0, 0)`;
  });

  const onPointerEnter = (event: PointerEvent) => {
    if (event.pointerType === "mouse") hovering.current = true;
  };
  const onPointerLeave = () => {
    hovering.current = false;
  };

  return (
    <div
      ref={viewport}
      className="marquee-row relative overflow-hidden py-1.5"
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
    >
      <div ref={track} className="marquee-track flex w-max will-change-transform">
        {Array.from({ length: COPIES }, (_, copy) => (
          <ul
            key={copy}
            ref={copy === 0 ? firstCopy : undefined}
            aria-label={copy === 0 ? row.label : undefined}
            aria-hidden={copy > 0 ? true : undefined}
            className={cn("marquee-copy flex shrink-0 gap-3 pr-3", copy > 0 && "marquee-clone")}
          >
            {row.items.map((item) => {
              const icon = brandIcons[item.slug];
              return (
                <li
                  key={item.slug}
                  className="marquee-item flex h-12 shrink-0 items-center gap-2.5 rounded-full border bg-surface/70 pl-3.5 pr-4 md:h-14 md:gap-3 md:pl-4 md:pr-5"
                  style={{ "--brand-l": icon.light, "--brand-d": icon.dark } as CSSProperties}
                >
                  <BrandMark
                    slug={item.slug}
                    className={cn("brand-mark shrink-0", markSize[item.slug] ?? "size-5 md:size-[22px]")}
                  />
                  <span className="whitespace-nowrap text-[15px] font-medium tracking-[-0.01em] text-fg/85 md:text-base">
                    {item.name}
                  </span>
                </li>
              );
            })}
          </ul>
        ))}
      </div>
    </div>
  );
}
