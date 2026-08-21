"use client";

import { chapters, profile } from "@/lib/profile";
import { useJourney } from "@/components/space/JourneyProvider";

/**
 * Corner telemetry. Deliberately sparse: it should read as instrumentation
 * around the content, never compete with it.
 */
export function MissionHud() {
  const { activeChapter, webgl, reducedMotion } = useJourney();
  const chapter = chapters[activeChapter] ?? chapters[0];

  const status =
    webgl === "ready"
      ? reducedMotion
        ? "Static Mode"
        : "Systems Online"
      : webgl === "unavailable"
        ? "Text Mode"
        : "Initialising";

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 hidden md:block"
    >
      {/* Destination readout, mirroring the reference frame. */}
      <div className="mono absolute right-6 top-1/2 -translate-y-1/2 space-y-4 text-right text-[0.6rem] uppercase tracking-[0.24em] text-slate-500 xl:right-9">
        <div>
          <div className="text-slate-600">Lat</div>
          <div className="mt-1 text-slate-400">{profile.coordinates.lat}</div>
        </div>
        <div>
          <div className="text-slate-600">Lng</div>
          <div className="mt-1 text-slate-400">{profile.coordinates.lng}</div>
        </div>
        <div className="h-8 w-px bg-gradient-to-b from-slate-700 to-transparent ml-auto" />
        <div>
          <div className="text-slate-600">Destination</div>
          <div className="mt-1 text-sky-300/90">The Future</div>
        </div>
      </div>

      {/* Current chapter, bottom left. */}
      <div className="mono absolute bottom-6 left-6 flex items-center gap-3 text-[0.6rem] uppercase tracking-[0.26em] text-slate-500 xl:left-9">
        <span className="text-slate-600">{chapter.index}</span>
        <span className="h-px w-6 bg-slate-700" />
        <span className="text-slate-400">{chapter.code}</span>
      </div>

      {/* Systems status, bottom right. */}
      <div className="mono absolute bottom-6 right-6 flex items-center gap-2 text-[0.6rem] uppercase tracking-[0.26em] text-slate-500 xl:right-9">
        <span
          className={`size-1.5 rounded-full ${
            webgl === "ready" ? "bg-emerald-400" : "bg-amber-400"
          }`}
        />
        {status}
      </div>
    </div>
  );
}
