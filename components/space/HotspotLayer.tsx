"use client";

import { useEffect, useMemo, useRef } from "react";
import { projects, skillGroups, stationModules } from "@/lib/profile";
import { useJourney } from "./JourneyProvider";

interface MarkerContent {
  code: string;
  title: string;
  meta: string;
  /** Extra lines shown once the body is hovered. */
  detail: string[];
}

/**
 * Every interactive body gets a label sourced from the same profile data the
 * HTML sections render, so the scene can never drift out of sync with the CV.
 */
function buildMarkerContent(): Record<string, MarkerContent> {
  const content: Record<string, MarkerContent> = {
    "home-planet": {
      code: "ORIGIN",
      title: "Launch Pad",
      meta: "Bengaluru, India",
      detail: ["Select to begin the journey"],
    },
    "about-planet": {
      code: "HOME WORLD",
      title: "Who I Am",
      meta: "B.Tech AI & DS · CGPA 8.37",
      detail: ["Select to read the dossier"],
    },
  };

  skillGroups.forEach((group, index) => {
    content[group.id] = {
      code: `SKILL ${String(index + 1).padStart(2, "0")}`,
      title: group.label,
      meta: `${group.skills.length} technologies`,
      detail: group.skills.slice(0, 4),
    };
  });

  projects.forEach((project) => {
    content[project.id] = {
      code: `PROJECT ${project.number}`,
      title: project.title,
      meta: `${project.status} · ${project.period}`,
      detail: [project.tagline, project.tech.slice(0, 4).join(" · ")],
    };
  });

  stationModules.forEach((module, index) => {
    content[module.id] = {
      code: `MODULE ${String(index + 1).padStart(2, "0")}`,
      title: module.title,
      meta: `${module.subtitle} · ${module.year}`,
      detail: [module.place],
    };
  });

  return content;
}

export function HotspotLayer() {
  const { engineRef, hovered, webgl, reducedMotion } = useJourney();
  const layerRef = useRef<HTMLDivElement>(null);
  const markerRefs = useRef(new Map<string, HTMLDivElement>());
  const cardRef = useRef<HTMLDivElement>(null);

  const content = useMemo(() => buildMarkerContent(), []);
  const ids = useMemo(() => Object.keys(content), [content]);

  useEffect(() => {
    if (webgl !== "ready") return;

    let frame = 0;

    const tick = () => {
      frame = requestAnimationFrame(tick);

      const engine = engineRef.current;
      if (!engine) return;

      for (const hotspot of engine.hotspots) {
        const node = markerRefs.current.get(hotspot.id);
        if (!node) continue;

        if (!hotspot.visible) {
          if (node.style.opacity !== "0") {
            node.style.opacity = "0";
            node.style.visibility = "hidden";
          }
          continue;
        }

        // Nearby bodies get a slightly larger, brighter marker.
        const scale = 0.85 + hotspot.proximity * 0.35;
        node.style.visibility = "visible";
        node.style.opacity = hovered?.id === hotspot.id ? "1" : "0.72";
        node.style.transform = `translate3d(${hotspot.x}px, ${hotspot.y}px, 0) translate(-50%, -50%) scale(${scale})`;
      }

      const card = cardRef.current;
      if (card && hovered) {
        const hotspot = engine.getHotspot(hovered.id);
        if (hotspot?.visible) {
          // Flip the card to whichever side has room.
          const flipX = hotspot.x > window.innerWidth * 0.6 ? -1 : 1;
          const flipY = hotspot.y > window.innerHeight * 0.65 ? -1 : 1;

          card.style.visibility = "visible";
          card.style.opacity = "1";
          card.style.transform = `translate3d(${hotspot.x}px, ${hotspot.y}px, 0) translate(${
            flipX > 0 ? "26px" : "calc(-100% - 26px)"
          }, ${flipY > 0 ? "16px" : "calc(-100% - 16px)"})`;
        } else {
          card.style.opacity = "0";
          card.style.visibility = "hidden";
        }
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [engineRef, hovered, webgl]);

  if (webgl !== "ready") return null;

  const hoveredContent = hovered ? content[hovered.id] : null;

  return (
    <div
      ref={layerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-20 overflow-hidden"
    >
      {ids.map((id) => (
        <div
          key={id}
          ref={(node) => {
            if (node) markerRefs.current.set(id, node);
            else markerRefs.current.delete(id);
          }}
          style={{ visibility: "hidden", opacity: 0 }}
          className="absolute left-0 top-0 transition-opacity duration-300 will-change-transform"
        >
          <span className="relative grid size-6 place-items-center">
            <span className="absolute inset-0 rounded-full border border-sky-300/50" />
            <span
              className={`absolute inset-0 rounded-full border border-sky-200/60 ${
                reducedMotion ? "" : "animate-marker-ping"
              }`}
            />
            <span className="size-1 rounded-full bg-sky-100 shadow-[0_0_10px_rgba(147,197,253,0.9)]" />
          </span>
        </div>
      ))}

      {hoveredContent ? (
        <div
          ref={cardRef}
          style={{ visibility: "hidden", opacity: 0 }}
          className="absolute left-0 top-0 w-[min(20rem,70vw)] rounded-lg border border-sky-400/25 bg-[#050813]/92 p-4 shadow-[0_24px_70px_rgba(2,6,23,0.75)] backdrop-blur-md transition-opacity duration-200 will-change-transform"
        >
          <div className="mono text-[0.62rem] uppercase tracking-[0.28em] text-sky-300/80">
            {hoveredContent.code}
          </div>
          <div className="mt-2 text-sm font-semibold leading-snug text-slate-100">
            {hoveredContent.title}
          </div>
          <div className="mono mt-1 text-[0.68rem] text-slate-400">
            {hoveredContent.meta}
          </div>
          {hoveredContent.detail.length > 0 ? (
            <div className="mt-3 space-y-1 border-t border-slate-700/60 pt-3">
              {hoveredContent.detail.map((line) => (
                <p key={line} className="text-xs leading-relaxed text-slate-400">
                  {line}
                </p>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
