"use client";

import { useEffect } from "react";
import { useTheme } from "next-themes";
import { Aperture } from "lucide-react";
import { useJourney } from "@/components/space/JourneyProvider";

/**
 * Exposure control for the whole experience.
 *
 * A conventional light mode would mean a white page behind a deep-space
 * scene, so instead this switches the colour grade: "Deep Space" is the
 * near-black default, "Nebula" lifts the blacks and softens the vignette for
 * brighter viewing conditions. It drives both the CSS variables and the
 * renderer's grade pass, so HTML and WebGL stay in step.
 *
 * `useTheme` reports `undefined` until it has mounted, which matches what the
 * server rendered — so no mounted flag is needed to avoid a hydration
 * mismatch here.
 */
export function GradeToggle() {
  const { theme, setTheme } = useTheme();
  const { engineRef, webgl } = useJourney();

  const isNebula = theme === "light";

  useEffect(() => {
    if (webgl !== "ready") return;
    engineRef.current?.setGrade(isNebula ? "nebula" : "deep-space");
  }, [engineRef, isNebula, webgl]);

  const label = isNebula
    ? "Switch to deep space grade (darker)"
    : "Switch to nebula grade (brighter)";

  return (
    <button
      type="button"
      onClick={() => setTheme(isNebula ? "dark" : "light")}
      aria-label={label}
      title={label}
      className="group grid size-10 place-items-center rounded-full border border-slate-100/12 text-slate-400 transition-colors hover:border-sky-300/40 hover:text-sky-200 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-sky-400/70"
    >
      {/* Rotation keys off the theme class on <html>, which next-themes sets
          before paint, so the icon is never briefly wrong. */}
      <Aperture className="size-4 transition-transform duration-700 light:rotate-180" />
    </button>
  );
}
