"use client";

import { ArrowRight, Download } from "lucide-react";
import { chapters, heroStats, profile } from "@/lib/profile";
import { Chapter } from "@/components/shared/Chapter";
import { Reveal, RevealHeading } from "@/components/shared/Reveal";
import { SpaceButton } from "@/components/ui/space-button";
import { useJourney } from "@/components/space/JourneyProvider";
import { asset } from "@/lib/utils";

export function HeroSection() {
  const { scrollToChapter, reducedMotion } = useJourney();
  const chapter = chapters[0];

  return (
    <Chapter id={chapter.id} index={0} className="justify-center py-20 lg:py-20">
      {/* The 3D subject occupies the right of the frame, so the type column
          is capped well short of the viewport width. */}
      <div className="w-full max-w-[36rem]">
        <Reveal y={14} delay={0.05}>
          <p className="mono text-[0.66rem] uppercase tracking-[0.34em] text-sky-300/90">
            ML Engineer <span className="text-slate-600">·</span> Builder{" "}
            <span className="text-slate-600">·</span> Problem Solver
          </p>
        </Reveal>

        <RevealHeading
          as="h1"
          id={`${chapter.id}-heading`}
          delay={0.12}
          lines={[
            "Building",
            { text: "Intelligent", accent: true },
            "Systems",
            "That Scale.",
          ]}
          className="mt-7 text-[clamp(2.6rem,7.4vw,5.6rem)] font-bold uppercase leading-[0.92] tracking-[-0.02em] text-slate-50"
          accentClassName="bg-gradient-to-r from-sky-300 via-indigo-300 to-violet-400 bg-clip-text text-transparent"
        />

        <Reveal delay={0.45} y={20}>
          <p className="mt-7 max-w-md text-[0.95rem] leading-[1.85] text-slate-400">
            I build production-grade ML systems, from RAG pipelines to MLOps and
            LLM applications. Turning data into real-world impact.
          </p>
        </Reveal>

        <Reveal delay={0.58} y={20}>
          <div className="mt-9 flex flex-wrap items-center gap-4">
            <SpaceButton size="lg" onClick={() => scrollToChapter(3)}>
              Explore My Work
              <ArrowRight className="size-4 transition-transform duration-400 group-hover:translate-x-1" />
            </SpaceButton>

            <SpaceButton asChild variant="ghost" size="lg">
              <a href={asset(profile.resumePath)} download>
                Download Resume
                <Download className="size-4 transition-transform duration-400 group-hover:translate-y-0.5" />
              </a>
            </SpaceButton>
          </div>
        </Reveal>

        <Reveal delay={0.72} y={20}>
          <dl className="mt-11 grid max-w-lg grid-cols-3 gap-x-4 border-t border-slate-100/10 pt-6">
            {heroStats.map((stat) => (
              <div key={stat.label}>
                <dd className="text-2xl font-semibold text-slate-100 sm:text-3xl">
                  {stat.value}
                </dd>
                <dt className="mono mt-2 text-[0.58rem] uppercase tracking-[0.22em] text-slate-500">
                  {stat.label}
                </dt>
              </div>
            ))}
          </dl>
        </Reveal>

        <Reveal delay={0.85} y={16}>
          <div className="mono mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-[0.6rem] uppercase tracking-[0.24em] text-slate-500">
            <span className="flex items-center gap-2">
              <span className="relative flex size-1.5">
                {!reducedMotion ? (
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-70" />
                ) : null}
                <span className="relative inline-flex size-1.5 rounded-full bg-emerald-400" />
              </span>
              {profile.availability}
            </span>
            <span aria-hidden="true" className="h-3 w-px bg-slate-700" />
            <span>Current Location — {profile.location}</span>
          </div>
        </Reveal>
      </div>

      {/* Scroll affordance, centred under the whole frame. */}
      <Reveal
        delay={1}
        y={12}
        className="pointer-events-none absolute inset-x-0 bottom-6 flex justify-center"
      >
        <button
          type="button"
          onClick={() => scrollToChapter(1)}
          className="pointer-events-auto mono flex flex-col items-center gap-3 text-[0.56rem] uppercase tracking-[0.34em] text-slate-500 transition-colors hover:text-sky-300 focus-visible:outline-none focus-visible:text-sky-300"
        >
          <span
            aria-hidden="true"
            className="relative h-9 w-px overflow-hidden bg-slate-700/70"
          >
            <span
              className={`absolute inset-x-0 top-0 h-3 bg-sky-300 ${
                reducedMotion ? "" : "animate-scroll-hint"
              }`}
            />
          </span>
          Scroll to Explore
        </button>
      </Reveal>
    </Chapter>
  );
}
