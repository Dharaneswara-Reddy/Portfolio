"use client";

import { useEffect, useRef } from "react";
import { chapters, projects, skillGroups, stationModules } from "@/lib/profile";
import { useJourney } from "./JourneyProvider";
import type { Hotspot, SpaceEngine } from "./engine/SpaceEngine";

/** Elements that should swallow the pointer instead of the 3D scene. */
const UI_SELECTOR = "a, button, input, textarea, select, [data-ui-panel]";

function supportsWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl")),
    );
  } catch {
    return false;
  }
}

export function SpaceCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const {
    setActiveChapter,
    setHovered,
    setOpenProject,
    setOpenSkill,
    setWebgl,
    registerHighlightSink,
    scrollToChapter,
    reducedMotion,
    engineRef,
    setLoad,
  } = useJourney();

  // Keep the latest callbacks reachable from listeners that are bound once.
  // Declared before the mount effect so the ref is fresh by the time the
  // scene's listeners can fire.
  const handlers = useRef({
    setActiveChapter,
    setHovered,
    setOpenProject,
    setOpenSkill,
    scrollToChapter,
  });

  useEffect(() => {
    handlers.current = {
      setActiveChapter,
      setHovered,
      setOpenProject,
      setOpenSkill,
      scrollToChapter,
    };
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (!supportsWebGL()) {
      // Nothing to build, so the loading screen should not hold the page.
      setLoad(1, "Text mode");
      setWebgl("unavailable");
      return;
    }

    let engine: SpaceEngine | null = null;
    let disposed = false;
    const cleanups: (() => void)[] = [];

    const onSelect = (hotspot: Hotspot) => {
      const { setOpenProject: openProject, setOpenSkill: openSkill, scrollToChapter: goto } =
        handlers.current;

      if (hotspot.kind === "project") {
        openProject(hotspot.id);
        goto(3);
      } else if (hotspot.kind === "skill") {
        openSkill(hotspot.id);
        goto(2);
      } else if (hotspot.kind === "station") {
        goto(4);
      } else {
        // Clicking the launch-pad world begins the journey proper.
        goto(hotspot.chapter === 0 ? 1 : hotspot.chapter);
      }
    };

    // The engine pulls in three.js, so load it only once we know WebGL exists.
    void (async () => {
      setLoad(0.04, "Loading engine");

      const [{ SpaceEngine: Engine }, { detectQuality, prefersReducedMotion }] =
        await Promise.all([import("./engine/SpaceEngine"), import("./engine/quality")]);

      if (disposed) return;
      setLoad(0.12, "Building scene");

      try {
        engine = new Engine(
          {
            canvas,
            quality: detectQuality(),
            reducedMotion: prefersReducedMotion(),
            onHoverChange: (hotspot) => handlers.current.setHovered(hotspot),
            onSelect,
            onReady: () => {
              setLoad(1, "Ready");
              setWebgl("ready");
            },
            // Engine build runs 0-1; map it into the band between module load
            // and first paint so the bar advances monotonically.
            onProgress: (value, label) => setLoad(0.12 + value * 0.84, label),
          },
          {
            skills: skillGroups.map((group) => ({
              id: group.id,
              orbit: group.orbit,
              radius: group.radius,
              hue: group.hue,
              speed: group.speed,
              inclination: group.inclination,
            })),
            projects: projects.map((project) => ({
              id: project.id,
              orbit: project.orbit,
              radius: project.radius,
              hue: project.hue,
              speed: project.speed,
              inclination: project.inclination,
              phase: project.phase,
            })),
            stationModules: stationModules.map((module) => module.id),
          },
        );
      } catch (error) {
        console.error("Space scene failed to initialise", error);
        setLoad(1, "Text mode");
        setWebgl("unavailable");
        return;
      }

      engineRef.current = engine;

      /* ---------------- scroll -> camera ---------------- */

      let sections: { top: number; height: number }[] = [];

      const measure = () => {
        const nodes = chapters
          .map((chapter) => document.getElementById(chapter.id))
          .filter((node): node is HTMLElement => Boolean(node));

        sections = nodes.map((node) => {
          const rect = node.getBoundingClientRect();
          return { top: rect.top + window.scrollY, height: Math.max(rect.height, 1) };
        });
      };

      let currentChapter = -1;

      const syncJourney = (snap = false) => {
        if (!engine || sections.length === 0) return;

        const scrollY = window.scrollY;
        const viewport = window.innerHeight;
        const maxScroll = Math.max(
          document.documentElement.scrollHeight - viewport,
          1,
        );

        // Camera: travels from chapter i's destination toward chapter i+1's
        // as the page scrolls from section i's top to section i+1's top. At
        // scroll 0 this lands exactly on the opening establishing shot.
        let cameraIndex = 0;
        for (let i = 0; i < sections.length; i++) {
          if (scrollY >= sections[i].top - 1) cameraIndex = i;
        }

        const start = sections[cameraIndex].top;
        const next = sections[cameraIndex + 1];
        // The final chapter runs to the bottom of the document so the journey
        // still completes even with the footer below it.
        const end = next ? next.top : maxScroll;
        const local = Math.min(
          Math.max((scrollY - start) / Math.max(end - start, 1), 0),
          1,
        );

        if (snap) engine.snapJourney(cameraIndex, local);
        else engine.setJourney(cameraIndex, local);

        // Rail and hotspots follow whatever fills the middle of the viewport.
        const probe = scrollY + viewport * 0.5;
        let viewIndex = 0;
        for (let i = 0; i < sections.length; i++) {
          if (probe >= sections[i].top) viewIndex = i;
        }

        engine.setActiveChapter(viewIndex);

        if (viewIndex !== currentChapter) {
          currentChapter = viewIndex;
          handlers.current.setActiveChapter(viewIndex);
        }
      };

      let scrollQueued = false;
      const onScroll = () => {
        if (scrollQueued) return;
        scrollQueued = true;
        requestAnimationFrame(() => {
          scrollQueued = false;
          syncJourney();
        });
      };

      measure();
      syncJourney(true);

      window.addEventListener("scroll", onScroll, { passive: true });
      cleanups.push(() => window.removeEventListener("scroll", onScroll));

      const resizeObserver = new ResizeObserver(() => {
        measure();
        engine?.resize();
        syncJourney();
      });
      const main = document.querySelector("main");
      if (main) resizeObserver.observe(main);
      cleanups.push(() => resizeObserver.disconnect());

      const onResize = () => {
        measure();
        engine?.resize();
        syncJourney();
      };
      window.addEventListener("resize", onResize);
      cleanups.push(() => window.removeEventListener("resize", onResize));

      /* ---------------- pointer -> parallax + picking ---------------- */

      const fine = window.matchMedia("(hover: hover) and (pointer: fine)");

      const onPointerMove = (event: PointerEvent) => {
        if (!engine) return;

        const x = (event.clientX / window.innerWidth) * 2 - 1;
        const y = -((event.clientY / window.innerHeight) * 2 - 1);
        engine.setPointer(x, y, true);

        const target = event.target as HTMLElement | null;
        engine.setPickingBlocked(Boolean(target?.closest(UI_SELECTOR)));
      };

      const onPointerLeave = () => engine?.setPointer(0, 0, false);

      if (fine.matches) {
        window.addEventListener("pointermove", onPointerMove, { passive: true });
        document.addEventListener("pointerleave", onPointerLeave);
        cleanups.push(() => {
          window.removeEventListener("pointermove", onPointerMove);
          document.removeEventListener("pointerleave", onPointerLeave);
        });
      }

      const onClick = (event: MouseEvent) => {
        if (!engine) return;
        const target = event.target as HTMLElement | null;
        if (target?.closest(UI_SELECTOR)) return;
        engine.activateHovered();
      };
      window.addEventListener("click", onClick);
      cleanups.push(() => window.removeEventListener("click", onClick));

      // Touch: no hover pass, so hit-test inside the tap itself.
      const onPointerDown = (event: PointerEvent) => {
        if (!engine || event.pointerType === "mouse") return;
        const target = event.target as HTMLElement | null;
        if (target?.closest(UI_SELECTOR)) return;

        const x = (event.clientX / window.innerWidth) * 2 - 1;
        const y = -((event.clientY / window.innerHeight) * 2 - 1);
        const hit = engine.pickAt(x, y);
        if (hit) onSelect(hit);
      };
      window.addEventListener("pointerdown", onPointerDown, { passive: true });
      cleanups.push(() => window.removeEventListener("pointerdown", onPointerDown));

      /* ---------------- lifecycle ---------------- */

      const onVisibility = () => {
        if (!engine) return;
        if (document.hidden) engine.stop();
        else engine.start();
      };
      document.addEventListener("visibilitychange", onVisibility);
      cleanups.push(() => document.removeEventListener("visibilitychange", onVisibility));

      const onContextLost = (event: Event) => {
        event.preventDefault();
        engine?.stop();
        setWebgl("unavailable");
      };
      canvas.addEventListener("webglcontextlost", onContextLost);
      cleanups.push(() => canvas.removeEventListener("webglcontextlost", onContextLost));

      cleanups.push(registerHighlightSink((id) => engine?.setExternalHighlight(id)));

      engine.start();
    })();

    return () => {
      disposed = true;
      for (const cleanup of cleanups) cleanup();
      engineRef.current = null;
      engine?.dispose();
    };
    // Every dependency here is stable for the life of the provider, so this
    // effect runs exactly once; changing values are read via `handlers`.
  }, [engineRef, registerHighlightSink, setLoad, setWebgl]);

  // Reduced-motion can be toggled at the OS level while the page is open.
  useEffect(() => {
    engineRef.current?.setReducedMotion(reducedMotion);
  }, [engineRef, reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 h-full w-full"
    />
  );
}
