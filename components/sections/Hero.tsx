import { ArrowDown, Github, Linkedin, Mail } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { CountUp } from "@/components/ui/CountUp";
import { hero, profile, readouts } from "@/lib/profile";
import { asset, cn } from "@/lib/utils";

/** Entrance delay for an `.enter` element, in milliseconds. */
const after = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

// Mobile is two columns, desktop four; hairlines sit between neighbours only.
const readoutCell = [
  "md:pl-0",
  "border-l pl-5 md:pl-6",
  "mt-6 md:mt-0 md:border-l md:pl-6",
  "mt-6 border-l pl-5 md:mt-0 md:pl-6",
];

export function Hero() {
  // Each word gets a running index so the headline resolves left to right.
  let wordIndex = 0;
  const words = (text: string, className?: string) =>
    text.split(" ").map((word) => {
      const index = wordIndex++;
      return (
        <Word key={index} index={index} className={className}>
          {word}
        </Word>
      );
    });

  return (
    <section id="top" aria-labelledby="hero-title" className="relative isolate overflow-hidden">
      <div
        aria-hidden="true"
        className="hero-grid pointer-events-none absolute inset-x-0 top-0 -z-10 h-[760px]"
      />

      <div className="page flex min-h-[100svh] flex-col pb-8 pt-28 md:pb-10 md:pt-32">
        <div className="flex-1">
          <p className="enter" style={after(0)}>
            <span className="inline-flex items-center gap-2.5 rounded-full border border-fg/10 bg-surface/70 py-1.5 pl-3 pr-3.5 text-[13px] text-muted shadow-[0_1px_2px_rgb(var(--shadow)/0.04)] backdrop-blur">
              <span aria-hidden="true" className="relative flex size-2">
                <span className="ping absolute inset-0 rounded-full bg-ok" />
                <span className="relative size-2 rounded-full bg-ok" />
              </span>
              <span>
                <span className="font-medium text-fg">{profile.availability}</span>
                {/* Too long for one line on a phone; About and Contact repeat it. */}
                <span className="hidden sm:inline">
                  <span aria-hidden="true" className="mx-1.5 text-subtle">
                    ·
                  </span>
                  <span className="sr-only">, </span>
                  {profile.availabilityDetail}
                </span>
              </span>
            </span>
          </p>

          <p className="eyebrow enter mt-9 md:mt-10" style={after(80)}>
            {profile.name}
            <span aria-hidden="true" className="mx-2 hidden text-subtle sm:inline">
              —
            </span>
            <span className="sr-only">, </span>
            <span className="mt-1 block sm:mt-0 sm:inline">{profile.role}</span>
          </p>

          <h1 id="hero-title" className="display-1 mt-4 max-w-[13.5em]">
            {words(hero.lead)}
            {words(hero.emphasis, "serif-em pr-[0.04em] text-accent-text")}
            {words(hero.tail)}
          </h1>

          <p
            className="enter mt-7 max-w-[39rem] text-[clamp(1.05rem,1rem+0.3vw,1.2rem)] leading-relaxed text-muted"
            style={after(720)}
          >
            {hero.summary}
          </p>

          <div className="enter mt-9 flex flex-wrap items-center gap-3" style={after(840)}>
            <a href="#work" className="btn btn-primary btn-md">
              See selected work
              <ArrowDown aria-hidden="true" className="nudge-down size-4" strokeWidth={2} />
            </a>
            <a href={asset(profile.resumePath)} download className="btn btn-secondary btn-md">
              Download résumé
            </a>
            <span aria-hidden="true" className="mx-1.5 hidden h-5 w-px bg-fg/15 sm:block" />
            <div className="flex items-center">
              <a
                href={profile.githubUrl}
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub"
                data-tip="GitHub"
                className="icon-btn"
              >
                <Github aria-hidden="true" className="size-[18px]" strokeWidth={1.75} />
              </a>
              <a
                href={profile.linkedinUrl}
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn"
                data-tip="LinkedIn"
                className="icon-btn"
              >
                <Linkedin aria-hidden="true" className="size-[18px]" strokeWidth={1.75} />
              </a>
              <a
                href={`mailto:${profile.email}`}
                aria-label={`Email ${profile.email}`}
                data-tip="Email"
                className="icon-btn"
              >
                <Mail aria-hidden="true" className="size-[18px]" strokeWidth={1.75} />
              </a>
            </div>
          </div>
        </div>

        {/* Instrument readout: four figures, each quoted from a project. */}
        <div data-enter className="enter mt-16 md:mt-14" style={after(1000)}>
          <div aria-hidden="true" className="ruler" />
          <dl className="grid grid-cols-2 md:grid-cols-4">
            {readouts.map((readout, i) => (
              <div key={readout.label} className={cn("flex flex-col pt-6 md:pt-7", readoutCell[i])}>
                <dt className="order-2 mt-2.5 text-sm text-fg">{readout.label}</dt>
                <dd className="order-1 text-[clamp(2rem,1.5rem+1.6vw,3.1rem)] font-medium leading-none tracking-[-0.045em]">
                  <CountUp
                    value={readout.value}
                    decimals={readout.decimals}
                    prefix={readout.prefix}
                    suffix={readout.suffix}
                    delay={0.95 + i * 0.12}
                  />
                </dd>
                <dd className="order-3 mt-1.5 font-mono text-[10.5px] uppercase tracking-[0.12em] text-muted">
                  {readout.source}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

/** One headline word, followed by its own space so lines still wrap. */
function Word({
  children,
  index,
  className,
}: {
  children: ReactNode;
  index: number;
  className?: string;
}) {
  return (
    <>
      <span className={cn("word", className)} style={{ "--i": index } as CSSProperties}>
        {children}
      </span>{" "}
    </>
  );
}
