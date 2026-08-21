"use client";

import { useState } from "react";
import {
  ArrowUpRight,
  Check,
  Copy,
  Download,
  Github,
  Linkedin,
  Mail,
  Phone,
} from "lucide-react";
import { chapters, contactChannels, profile } from "@/lib/profile";
import { Chapter, ChapterLabel } from "@/components/shared/Chapter";
import { Reveal, RevealHeading } from "@/components/shared/Reveal";
import { SpaceButton } from "@/components/ui/space-button";
import { asset } from "@/lib/utils";

const ICONS = {
  mail: Mail,
  phone: Phone,
  github: Github,
  linkedin: Linkedin,
} as const;

export function ContactSection() {
  const chapter = chapters[5];
  const [copied, setCopied] = useState<string | null>(null);

  const copy = async (id: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(id);
      window.setTimeout(() => setCopied((current) => (current === id ? null : current)), 1800);
    } catch {
      // Clipboard can be blocked by permissions; the link itself still works.
      setCopied(null);
    }
  };

  return (
    <Chapter id={chapter.id} index={5} minHeight="min-h-[115vh]">
      <div className="w-full max-w-[40rem]">
        <ChapterLabel index={chapter.index} code={chapter.code} />

        <RevealHeading
          id={`${chapter.id}-heading`}
          delay={0.08}
          lines={[
            "Let's Build Something",
            { text: "Beyond the Horizon.", accent: true },
          ]}
          className="mt-7 text-[clamp(2rem,5.2vw,3.8rem)] font-bold uppercase leading-[0.98] tracking-[-0.02em] text-slate-50"
          accentClassName="bg-gradient-to-r from-sky-300 via-indigo-300 to-violet-400 bg-clip-text text-transparent"
        />

        <Reveal delay={0.24} y={20}>
          <p className="mt-8 max-w-md text-[0.95rem] leading-[1.85] text-slate-400">
            Open to internships, research collaborations, and interesting ML
            problems.
          </p>
        </Reveal>

        <ul data-ui-panel className="mt-11 divide-y divide-slate-100/10 border-y border-slate-100/10">
          {contactChannels.map((channel, index) => {
            const Icon = ICONS[channel.icon];
            const external = channel.href.startsWith("http");

            return (
              <li key={channel.id}>
                <Reveal delay={0.3 + index * 0.07} y={16}>
                  <div className="group flex items-center gap-4 py-5">
                    <Icon
                      aria-hidden="true"
                      className="size-4 shrink-0 text-slate-500 transition-colors duration-300 group-hover:text-sky-300"
                    />

                    <a
                      href={channel.href}
                      target={external ? "_blank" : undefined}
                      rel={external ? "noreferrer" : undefined}
                      className="min-w-0 flex-1 focus-visible:outline-none"
                    >
                      <span className="mono block text-[0.56rem] uppercase tracking-[0.26em] text-slate-500">
                        {channel.label}
                      </span>
                      <span className="mt-1.5 block break-words text-sm text-slate-200 transition-colors duration-300 group-hover:text-sky-200">
                        {channel.value}
                      </span>
                    </a>

                    {channel.copyable ? (
                      <button
                        type="button"
                        onClick={() => copy(channel.id, channel.value)}
                        aria-label={`Copy ${channel.label.toLowerCase()}`}
                        className="grid size-9 shrink-0 place-items-center rounded-full border border-slate-100/12 text-slate-500 transition-colors hover:border-sky-300/40 hover:text-sky-200 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-sky-400/70"
                      >
                        {copied === channel.id ? (
                          <Check className="size-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="size-3.5" />
                        )}
                      </button>
                    ) : (
                      <ArrowUpRight
                        aria-hidden="true"
                        className="size-4 shrink-0 text-slate-600 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-sky-300"
                      />
                    )}
                  </div>
                </Reveal>
              </li>
            );
          })}
        </ul>

        <Reveal delay={0.6} y={20}>
          <div className="mt-10 flex flex-wrap items-center gap-4">
            <SpaceButton asChild size="lg">
              <a href={`mailto:${profile.email}`}>
                Send Email
                <Mail className="size-4" />
              </a>
            </SpaceButton>
            <SpaceButton asChild variant="outline" size="lg">
              <a href={asset(profile.resumePath)} download>
                Download Resume
                <Download className="size-4" />
              </a>
            </SpaceButton>
          </div>
        </Reveal>

        <Reveal delay={0.72} y={16}>
          <p className="mono mt-10 flex items-center gap-2.5 text-[0.6rem] uppercase tracking-[0.26em] text-slate-500">
            <span className="size-1.5 rounded-full bg-emerald-400" />
            {profile.availabilityNote}
          </p>
        </Reveal>
      </div>
    </Chapter>
  );
}
