"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { chapters } from "@/lib/profile";
import type { Hotspot, SpaceEngine } from "./engine/SpaceEngine";

export type WebGLStatus = "pending" | "ready" | "unavailable";

interface JourneyValue {
  /** Index into `chapters` for the section currently filling the viewport. */
  activeChapter: number;
  setActiveChapter: (index: number) => void;
  /** Body currently under the pointer in the 3D scene, if any. */
  hovered: Hotspot | null;
  setHovered: (hotspot: Hotspot | null) => void;
  /** Project whose detail panel is open. */
  openProject: string | null;
  setOpenProject: (id: string | null) => void;
  /** Skill group expanded in the star-system readout. */
  openSkill: string | null;
  setOpenSkill: (id: string | null) => void;
  /** Lights the matching planet when the pointer is over HTML content. */
  highlight: (id: string | null) => void;
  registerHighlightSink: (sink: (id: string | null) => void) => () => void;
  webgl: WebGLStatus;
  setWebgl: (status: WebGLStatus) => void;
  /** 0-1 scene build progress, driven by real milestones. */
  loadProgress: number;
  /** Short label for what is currently being built. */
  loadLabel: string;
  setLoad: (progress: number, label: string) => void;
  reducedMotion: boolean;
  scrollToChapter: (index: number) => void;
  /**
   * Live handle on the renderer. Read imperatively by the hotspot overlay so
   * marker positions can update every frame without React re-rendering.
   */
  engineRef: React.MutableRefObject<SpaceEngine | null>;
}

const JourneyContext = createContext<JourneyValue | null>(null);

export function useJourney() {
  const value = useContext(JourneyContext);
  if (!value) throw new Error("useJourney must be used inside JourneyProvider");
  return value;
}

export function JourneyProvider({ children }: { children: React.ReactNode }) {
  const [activeChapter, setActiveChapter] = useState(0);
  const [hovered, setHovered] = useState<Hotspot | null>(null);
  const [openProject, setOpenProject] = useState<string | null>(null);
  const [openSkill, setOpenSkill] = useState<string | null>(null);
  const [webgl, setWebgl] = useState<WebGLStatus>("pending");
  const [load, setLoadState] = useState({ progress: 0, label: "Initialising" });
  const [reducedMotion, setReducedMotion] = useState(false);

  const highlightSink = useRef<((id: string | null) => void) | null>(null);
  const engineRef = useRef<SpaceEngine | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  const registerHighlightSink = useCallback((sink: (id: string | null) => void) => {
    highlightSink.current = sink;
    return () => {
      if (highlightSink.current === sink) highlightSink.current = null;
    };
  }, []);

  const highlight = useCallback((id: string | null) => {
    highlightSink.current?.(id);
  }, []);

  const setLoad = useCallback((progress: number, label: string) => {
    // Progress must never go backwards, or the bar visibly stutters.
    setLoadState((current) =>
      progress <= current.progress ? current : { progress, label },
    );
  }, []);

  const scrollToChapter = useCallback((index: number) => {
    const chapter = chapters[index];
    if (!chapter) return;

    const section = document.getElementById(chapter.id);
    if (!section) return;

    // The camera follows scroll position, so a normal smooth scroll is all
    // that is needed — the 3D transition comes along for free.
    section.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
      block: "start",
    });
  }, []);

  const value = useMemo<JourneyValue>(
    () => ({
      activeChapter,
      setActiveChapter,
      hovered,
      setHovered,
      openProject,
      setOpenProject,
      openSkill,
      setOpenSkill,
      highlight,
      registerHighlightSink,
      webgl,
      setWebgl,
      loadProgress: load.progress,
      loadLabel: load.label,
      setLoad,
      reducedMotion,
      scrollToChapter,
      engineRef,
    }),
    [
      activeChapter,
      hovered,
      openProject,
      openSkill,
      highlight,
      registerHighlightSink,
      webgl,
      load,
      setLoad,
      reducedMotion,
      scrollToChapter,
    ],
  );

  return <JourneyContext.Provider value={value}>{children}</JourneyContext.Provider>;
}
