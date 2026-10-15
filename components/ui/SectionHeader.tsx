import type { ReactNode } from "react";
import { Reveal, Ruler } from "@/components/motion/Reveal";

type SectionHeaderProps = {
  id: string;
  index: string;
  label: string;
  title: ReactNode;
  intro?: ReactNode;
  aside?: ReactNode;
};

export function SectionHeader({ id, index, label, title, intro, aside }: SectionHeaderProps) {
  return (
    <header className="mb-14 md:mb-20">
      <Ruler />
      <Reveal className="mt-4 flex min-h-8 items-center justify-between gap-6">
        <p className="eyebrow tabular">
          <span className="text-accent-text">{index}</span>
          <span aria-hidden="true" className="mx-2 text-subtle">
            /
          </span>
          {label}
        </p>
        {aside}
      </Reveal>
      <div className="mt-10 grid gap-6 md:mt-14 md:grid-cols-12 md:gap-10">
        <Reveal delay={0.06} className="md:col-span-7">
          <h2 id={`${id}-title`} className="display-2">
            {title}
          </h2>
        </Reveal>
        {intro ? (
          <Reveal delay={0.14} className="md:col-span-5 md:pt-2">
            <p className="max-w-md text-[17px] leading-relaxed text-muted">{intro}</p>
          </Reveal>
        ) : null}
      </div>
    </header>
  );
}
