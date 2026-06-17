"use client";

import { useState } from "react";
import { Check, Copy, Download, Github, Linkedin, Mail, Phone } from "lucide-react";
import { profile } from "@/lib/profile";
import { FadeIn } from "@/components/shared/FadeIn";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { LiquidButton, MetalButton } from "@/components/ui/liquid-glass-button";

export function ContactSection() {
  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    await navigator.clipboard.writeText(profile.email);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <section
      id="contact"
      className="dot-grid bg-[#080b12] px-4 py-24 light:bg-slate-50 sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-4xl text-center">
        <SectionHeading
          label="contact"
          heading="Let's Build Something"
          align="center"
        />

        <FadeIn y={18}>
          <p className="mx-auto max-w-2xl text-xl leading-8 text-slate-400 light:text-slate-600">
            Open to internships, research collaborations, and interesting ML
            problems.
          </p>
        </FadeIn>

        <FadeIn delay={0.12} y={26} className="mt-10">
          <div className="mx-auto rounded-3xl border border-slate-800 bg-[#0f1420]/80 p-6 text-left shadow-2xl shadow-blue-950/20 backdrop-blur light:border-slate-200 light:bg-white/90 sm:p-10">
            <div className="grid gap-4">
              <ContactRow
                icon={<Mail className="size-5" />}
                label="Email"
                value={profile.email}
                href={`mailto:${profile.email}`}
                action={
                  <button
                    type="button"
                    aria-label="Copy email"
                    onClick={copyEmail}
                    className="grid size-10 place-items-center rounded-full border border-slate-800 text-slate-400 transition hover:border-blue-400/60 hover:text-blue-300 light:border-slate-200 light:text-slate-600"
                  >
                    {copied ? (
                      <Check className="size-4 text-emerald-400" />
                    ) : (
                      <Copy className="size-4" />
                    )}
                  </button>
                }
              />
              <ContactRow
                icon={<Phone className="size-5" />}
                label="Phone"
                value={profile.phone}
                href={`tel:${profile.phone.replace(/\s/g, "")}`}
              />
              <ContactRow
                icon={<Github className="size-5" />}
                label="GitHub"
                value="github.com/Dharaneswara-Reddy"
                href={profile.githubUrl}
              />
              <ContactRow
                icon={<Linkedin className="size-5" />}
                label="LinkedIn"
                value="linkedin.com/in/palle-venkata-reddy/"
                href={profile.linkedinUrl}
              />
            </div>

            <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-center">
              <LiquidButton asChild size="xl">
                <a href={`mailto:${profile.email}`}>
                  <Mail className="size-5" />
                  Send Email
                </a>
              </LiquidButton>
              <MetalButton asChild variant="default" size="xl">
                <a href={profile.resumePath} download>
                  <Download className="size-5" />
                  Download Resume
                </a>
              </MetalButton>
            </div>
          </div>
        </FadeIn>

        <FadeIn delay={0.2} y={18} className="mt-8">
          <span className="mono inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-4 py-2 text-xs font-medium text-emerald-300 light:text-emerald-700">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex size-2 rounded-full bg-emerald-400" />
            </span>
            Available for 2026 internship opportunities
          </span>
        </FadeIn>
      </div>
    </section>
  );
}

function ContactRow({
  icon,
  label,
  value,
  href,
  action,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  href: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-slate-800 bg-[#080b12]/70 p-4 light:border-slate-200 light:bg-slate-50">
      <div className="grid size-11 shrink-0 place-items-center rounded-full border border-blue-500/30 bg-blue-500/10 text-blue-300">
        {icon}
      </div>
      <a
        href={href}
        target={href.startsWith("http") ? "_blank" : undefined}
        rel={href.startsWith("http") ? "noreferrer" : undefined}
        className="min-w-0 flex-1"
      >
        <div className="mono text-xs text-slate-500">{label}</div>
        <div className="mt-1 break-words text-sm font-medium text-slate-200 transition hover:text-blue-300 light:text-slate-800 light:hover:text-blue-600 sm:text-base">
          {value}
        </div>
      </a>
      {action}
    </div>
  );
}
