"use client";

import { useEffect, useRef, useState } from "react";
import { useJourney } from "./JourneyProvider";

/**
 * A spacecraft-style targeting reticle. Desktop fine-pointer only — coarse
 * pointers keep the platform cursor, and the native cursor is never hidden
 * for anyone who cannot see this one.
 */
export function SpaceCursor() {
  const { hovered } = useJourney();
  const [enabled, setEnabled] = useState(false);
  const [interactive, setInteractive] = useState(false);

  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const readoutRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const sync = () => setEnabled(fine.matches && !motion.matches);
    sync();

    fine.addEventListener("change", sync);
    motion.addEventListener("change", sync);
    return () => {
      fine.removeEventListener("change", sync);
      motion.removeEventListener("change", sync);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;

    document.body.classList.add("has-space-cursor");

    let pointerX = window.innerWidth / 2;
    let pointerY = window.innerHeight / 2;
    let ringX = pointerX;
    let ringY = pointerY;
    let frame = 0;
    let last = performance.now();

    const onMove = (event: PointerEvent) => {
      pointerX = event.clientX;
      pointerY = event.clientY;

      const target = event.target as HTMLElement | null;
      setInteractive(Boolean(target?.closest("a, button, [role='button'], input")));
    };

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);

      const delta = Math.min((now - last) / 1000, 0.05);
      last = now;

      // The dot tracks exactly; the ring lags, which reads as inertia.
      const ease = 1 - Math.exp(-14 * delta);
      ringX += (pointerX - ringX) * ease;
      ringY += (pointerY - ringY) * ease;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${pointerX}px, ${pointerY}px, 0) translate(-50%, -50%)`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
      }
      if (readoutRef.current) {
        readoutRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(18px, 18px)`;
      }
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    frame = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(frame);
      document.body.classList.remove("has-space-cursor");
    };
  }, [enabled]);

  if (!enabled) return null;

  const targeting = Boolean(hovered);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[70]">
      <div
        ref={dotRef}
        className={`absolute left-0 top-0 size-1 rounded-full transition-colors duration-200 ${
          targeting ? "bg-sky-200" : "bg-slate-200"
        }`}
      />
      <div
        ref={ringRef}
        className={`absolute left-0 top-0 grid place-items-center rounded-full border transition-[width,height,border-color,opacity] duration-200 ${
          targeting
            ? "size-11 border-sky-300/90 opacity-100"
            : interactive
              ? "size-9 border-slate-200/70 opacity-90"
              : "size-6 border-slate-400/45 opacity-70"
        }`}
      >
        {targeting ? (
          <>
            <span className="absolute left-1/2 top-0 h-1.5 w-px -translate-x-1/2 bg-sky-300/90" />
            <span className="absolute bottom-0 left-1/2 h-1.5 w-px -translate-x-1/2 bg-sky-300/90" />
            <span className="absolute left-0 top-1/2 h-px w-1.5 -translate-y-1/2 bg-sky-300/90" />
            <span className="absolute right-0 top-1/2 h-px w-1.5 -translate-y-1/2 bg-sky-300/90" />
          </>
        ) : null}
      </div>
      <div
        ref={readoutRef}
        className={`mono absolute left-0 top-0 text-[0.58rem] uppercase tracking-[0.24em] transition-opacity duration-200 ${
          targeting ? "text-sky-300/90 opacity-100" : "opacity-0"
        }`}
      >
        Select
      </div>
    </div>
  );
}
