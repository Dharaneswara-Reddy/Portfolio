import { ArrowUpRight, Code2 } from "lucide-react";
import { projects } from "@/lib/profile";
import { cn } from "@/lib/utils";
import { FadeIn } from "@/components/shared/FadeIn";
import { GlowCard } from "@/components/shared/GlowCard";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { LiquidButton } from "@/components/ui/liquid-glass-button";

const statusStyles = {
  amber: "border-amber-400/25 bg-amber-400/10 text-amber-300 light:text-amber-700",
  green:
    "border-emerald-400/25 bg-emerald-400/10 text-emerald-300 light:text-emerald-700",
  blue: "border-blue-400/25 bg-blue-400/10 text-blue-300 light:text-blue-700",
};

export function ProjectsSection() {
  return (
    <section id="projects" className="bg-[#080b12] px-4 py-24 light:bg-slate-50 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <SectionHeading
          label="projects"
          heading="What I've Built"
          align="center"
        />

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {projects.map((project, index) => (
            <FadeIn key={project.title} delay={index * 0.12} y={28}>
              <GlowCard className="flex h-full flex-col p-6">
                <div className="mb-5 flex items-start justify-between gap-3">
                  <span className="mono text-sm font-medium text-blue-400">
                    {project.number}
                  </span>
                  <span
                    className={cn(
                      "mono rounded-full border px-3 py-1 text-[0.68rem]",
                      statusStyles[
                        project.statusTone as keyof typeof statusStyles
                      ],
                    )}
                  >
                    {project.status}
                  </span>
                </div>

                <div className="mb-4 flex flex-wrap gap-2">
                  {project.badges.map((badge) => (
                    <span
                      key={badge}
                      className="mono rounded-full border border-slate-800 bg-slate-950/50 px-2.5 py-1 text-[0.68rem] text-slate-400 light:border-slate-200 light:bg-slate-50 light:text-slate-600"
                    >
                      {badge}
                    </span>
                  ))}
                </div>

                <h3 className="text-xl font-semibold leading-snug text-slate-50 light:text-slate-950">
                  {project.title}
                </h3>
                <p className="mt-3 text-sm leading-6 text-blue-200/70 light:text-blue-700/80">
                  {project.tagline}
                </p>

                <ul className="mt-5 space-y-3 text-sm leading-6 text-slate-400 light:text-slate-600">
                  {project.points.map((point) => (
                    <li key={point} className="flex gap-3">
                      <span className="mt-2 size-1.5 shrink-0 rounded-full bg-blue-400" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-6 flex flex-wrap gap-2">
                  {project.tech.map((tech) => (
                    <span
                      key={tech}
                      className="mono rounded-full border border-slate-800 px-2.5 py-1 text-[0.68rem] text-slate-500 light:border-slate-200 light:text-slate-600"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                <div className="mt-auto flex flex-wrap gap-3 pt-7">
                  {project.links.map((link) => (
                    <LiquidButton key={link.label} asChild size="default">
                      <a href={link.href} target={link.href.startsWith("http") ? "_blank" : undefined} rel={link.href.startsWith("http") ? "noreferrer" : undefined}>
                        {link.label === "View Code" ? (
                          <Code2 className="size-4" />
                        ) : (
                          <ArrowUpRight className="size-4" />
                        )}
                        {link.label}
                      </a>
                    </LiquidButton>
                  ))}
                </div>
              </GlowCard>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}
