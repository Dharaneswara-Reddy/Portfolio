"use client";

import { animate, useInView, useReducedMotion } from "framer-motion";
import { useEffect, useLayoutEffect, useRef } from "react";

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

type CountUpProps = {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  delay?: number;
};

function formatFigure(n: number, decimals: number, prefix: string, suffix: string) {
  const digits = n.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  return `${prefix}${digits}${suffix}`;
}

/**
 * Counts a figure up from zero the first time it is seen.
 *
 * The server renders the final figure, which is what crawlers and visitors
 * without JavaScript read. On the client the count only runs if the figure
 * has not been seen yet — still offscreen, or still hidden behind the hero's
 * entrance fade — so nobody watches a number they already read reset to 0.
 */
export function CountUp({ value, decimals = 0, prefix = "", suffix = "", delay = 0 }: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const armed = useRef(false);
  const inView = useInView(ref, { once: true, margin: "0px 0px -5% 0px" });
  const reduce = useReducedMotion();

  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el || reduce || armed.current) return;
    const rect = el.getBoundingClientRect();
    const offscreen = rect.top > window.innerHeight || rect.bottom < 0;
    const host = el.closest<HTMLElement>("[data-enter]");
    const hidden = host ? Number(getComputedStyle(host).opacity) < 0.35 : false;
    if (offscreen || hidden) {
      el.textContent = formatFigure(0, decimals, prefix, suffix);
      armed.current = true;
    }
  }, [decimals, prefix, suffix, reduce]);

  useEffect(() => {
    if (!inView || !armed.current) return;
    const controls = animate(0, value, {
      duration: 1.8,
      delay,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (latest) => {
        if (ref.current) ref.current.textContent = formatFigure(latest, decimals, prefix, suffix);
      },
    });
    return () => controls.stop();
  }, [inView, value, delay, decimals, prefix, suffix]);

  return (
    <span ref={ref} className="tabular">
      {formatFigure(value, decimals, prefix, suffix)}
    </span>
  );
}
