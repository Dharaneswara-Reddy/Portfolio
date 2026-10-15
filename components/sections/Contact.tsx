import { ArrowDown, ArrowUpRight, Phone } from "lucide-react";
import type { ReactNode } from "react";
import { Reveal, Ruler, Stagger, StaggerItem } from "@/components/motion/Reveal";
import { CopyEmail } from "@/components/sections/CopyEmail";
import { LocalTime } from "@/components/ui/LocalTime";
import { profile } from "@/lib/profile";
import { asset } from "@/lib/utils";

type Channel = {
  label: string;
  value: string;
  href: string;
  icon: ReactNode;
  external?: boolean;
  download?: boolean;
};

const iconClass = "size-4 shrink-0 text-muted transition-colors duration-300 group-hover:text-fg";

const channels: Channel[] = [
  {
    label: "LinkedIn",
    value: profile.linkedinHandle,
    href: profile.linkedinUrl,
    external: true,
    icon: <ArrowUpRight aria-hidden="true" className={`nudge-diag ${iconClass}`} strokeWidth={2} />,
  },
  {
    label: "GitHub",
    value: profile.githubHandle,
    href: profile.githubUrl,
    external: true,
    icon: <ArrowUpRight aria-hidden="true" className={`nudge-diag ${iconClass}`} strokeWidth={2} />,
  },
  {
    label: "Phone",
    value: profile.phoneDisplay,
    href: `tel:${profile.phone.replace(/[^+\d]/g, "")}`,
    icon: <Phone aria-hidden="true" className={iconClass} strokeWidth={1.75} />,
  },
  {
    label: "Résumé",
    value: "PDF · 1 page",
    href: asset(profile.resumePath),
    download: true,
    icon: <ArrowDown aria-hidden="true" className={`nudge-down ${iconClass}`} strokeWidth={2} />,
  },
];

export function Contact() {
  return (
    <section id="contact" aria-labelledby="contact-title" className="py-16 md:py-24">
      <div className="page">
        <Ruler />
        <Reveal className="mt-4 flex min-h-8 items-center justify-between gap-6">
          <p className="eyebrow tabular">
            <span className="text-accent-text">05</span>
            <span aria-hidden="true" className="mx-2 text-subtle">
              /
            </span>
            Contact
          </p>
          <p className="eyebrow flex items-center gap-2">
            <span aria-hidden="true" className="relative flex size-1.5">
              <span className="ping absolute inset-0 rounded-full bg-ok" />
              <span className="relative size-1.5 rounded-full bg-ok" />
            </span>
            Available
          </p>
        </Reveal>

        <Reveal delay={0.06}>
          <h2
            id="contact-title"
            className="mt-12 max-w-[11em] text-[clamp(2.7rem,1.3rem+5.7vw,6.25rem)] font-medium leading-[0.98] tracking-[-0.05em] md:mt-16"
          >
            Let&apos;s build something <em className="serif-em">measurable</em>.
          </h2>
        </Reveal>

        <div className="mt-14 grid gap-14 md:mt-20 md:grid-cols-12 md:gap-10">
          <div className="md:col-span-7">
            <Reveal delay={0.1}>
              <p className="max-w-lg text-[17px] leading-relaxed text-muted">
                I&apos;m looking for AI and ML engineering roles — internships now, full-time from
                June 2027 — in Bengaluru, Hyderabad or remote. Write to me at the address below, or
                find me on LinkedIn and GitHub.
              </p>
            </Reveal>
            <Reveal delay={0.16}>
              <CopyEmail email={profile.email} />
            </Reveal>
          </div>

          <Stagger as="ul" className="border-t md:col-span-5" gap={0.06} delay={0.1}>
            {channels.map((channel) => (
              <StaggerItem as="li" key={channel.label} className="border-b">
                <a
                  href={channel.href}
                  {...(channel.external ? { target: "_blank", rel: "noreferrer" } : {})}
                  {...(channel.download ? { download: true } : {})}
                  className="line-trigger group flex items-center justify-between gap-4 py-4"
                >
                  <span className="eyebrow">{channel.label}</span>
                  <span className="flex min-w-0 items-center gap-2.5 text-[15px]">
                    <span className="link-line truncate">{channel.value}</span>
                    {channel.icon}
                  </span>
                </a>
              </StaggerItem>
            ))}
            <StaggerItem as="li" className="flex items-center justify-between gap-4 border-b py-4">
              <span className="eyebrow">Local time</span>
              <span className="text-[15px] text-muted">
                {profile.city} ·{" "}
                <LocalTime timeZone={profile.timeZone} zoneLabel="IST" className="text-fg" />
              </span>
            </StaggerItem>
          </Stagger>
        </div>
      </div>
    </section>
  );
}
