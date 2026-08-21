"use client";

import { aboutFacts, aboutParagraphs, chapters, profile } from "@/lib/profile";
import { Chapter, ChapterLabel, DataPoint } from "@/components/shared/Chapter";
import { Reveal, RevealHeading } from "@/components/shared/Reveal";
import { useJourney } from "@/components/space/JourneyProvider";

export function AboutSection() {
  const { highlight } = useJourney();
  const chapter = chapters[1];

  return (
    <Chapter id={chapter.id} index={1}>
      <div className="w-full max-w-[38rem]">
        <ChapterLabel index={chapter.index} code={chapter.code} />

        <RevealHeading
          id={`${chapter.id}-heading`}
          delay={0.08}
          lines={[{ text: "Who I Am", accent: false }]}
          className="mt-7 text-[clamp(2.2rem,5.6vw,4.2rem)] font-bold uppercase leading-[0.95] tracking-[-0.02em] text-slate-50"
        />

        <div
          data-ui-panel
          className="mt-9 space-y-6"
          // Looking at the dossier lights the planet it describes.
          onMouseEnter={() => highlight("about-planet")}
          onMouseLeave={() => highlight(null)}
        >
          {aboutParagraphs.map((paragraph, index) => (
            <Reveal key={paragraph} delay={0.16 + index * 0.09} y={20}>
              <p className="max-w-xl text-[0.95rem] leading-[1.9] text-slate-400">
                {paragraph}
              </p>
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.5} y={22}>
          <dl className="mt-12 grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-4">
            {aboutFacts.map((fact) => (
              <DataPoint
                key={fact.label}
                label={fact.label}
                value={fact.value}
                detail={fact.detail}
              />
            ))}
          </dl>
        </Reveal>

        <Reveal delay={0.62} y={16}>
          <p className="mono mt-11 flex flex-wrap items-center gap-x-4 gap-y-2 text-[0.6rem] uppercase tracking-[0.26em] text-slate-500">
            <span>{profile.education}</span>
            <span aria-hidden="true" className="h-3 w-px bg-slate-700" />
            <span>Batch {profile.batch}</span>
          </p>
        </Reveal>
      </div>
    </Chapter>
  );
}
