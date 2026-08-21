"use client";

import { useEffect, useState } from "react";
import { profile } from "@/lib/profile";
import { useJourney } from "./JourneyProvider";

/** Short hold so the handover reads as deliberate rather than a flicker. */
const MIN_VISIBLE_MS = 900;
/** Failsafe: never trap the visitor behind the loader. */
const MAX_VISIBLE_MS = 12000;

/**
 * Loading gate for the 3D scene.
 *
 * Deliberately plain: the same near-black ground, hairline rules, monospace
 * micro-labels and sky-to-violet accent the rest of the site uses, so it
 * reads as the first frame of the page rather than a separate screen.
 */
export function Preloader() {
  const { loadProgress, loadLabel, webgl } = useJourney();

  const [visible, setVisible] = useState(true);
  const [leaving, setLeaving] = useState(false);

  const done = loadProgress >= 1 || webgl === "unavailable";

  useEffect(() => {
    if (!visible) return;

    const mountedAt = performance.now();

    const dismiss = () => {
      setLeaving(true);
      window.setTimeout(() => setVisible(false), 600);
    };

    const failsafe = window.setTimeout(dismiss, MAX_VISIBLE_MS);

    if (done) {
      const remaining = Math.max(MIN_VISIBLE_MS - (performance.now() - mountedAt), 0);
      const timer = window.setTimeout(dismiss, remaining);
      return () => {
        window.clearTimeout(timer);
        window.clearTimeout(failsafe);
      };
    }

    return () => window.clearTimeout(failsafe);
  }, [done, visible]);

  // Nothing should scroll behind the loader.
  useEffect(() => {
    if (!visible) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [visible]);

  if (!visible) return null;

  const percent = Math.min(100, Math.round(loadProgress * 100));

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed inset-0 z-[90] grid place-items-center bg-[#03050f] transition-opacity duration-500 ${
        leaving ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      <div className="w-[min(320px,72vw)]">
        <div className="mb-7 flex items-baseline justify-between">
          <span className="text-sm font-semibold tracking-[0.14em] text-slate-100">
            {profile.initials}
          </span>
          <span className="mono text-[0.56rem] uppercase tracking-[0.28em] text-slate-600">
            Interstellar Portfolio
          </span>
        </div>

        <div
          role="progressbar"
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Loading progress"
          className="h-[2px] w-full overflow-hidden rounded-full bg-slate-100/15"
        >
          <div
            // Transform transitions run on the compositor, so the bar keeps
            // moving smoothly even while the main thread builds the scene.
            style={{ transform: `scaleX(${loadProgress})` }}
            className="h-full w-full origin-left rounded-full bg-gradient-to-r from-sky-400 via-indigo-300 to-violet-300 transition-transform duration-500 ease-out"
          />
        </div>

        <div className="mono mt-4 flex items-baseline justify-between text-[0.56rem] uppercase tracking-[0.26em]">
          <span className="text-slate-500">{loadLabel}</span>
          <span className="text-slate-300">{String(percent).padStart(3, "0")}</span>
        </div>
      </div>
    </div>
  );
}
