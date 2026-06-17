import { Brain, Cloud, Database } from "lucide-react";
import { skillGroups } from "@/lib/profile";
import { DisplayCards } from "@/components/ui/display-cards";
import { FadeIn } from "@/components/shared/FadeIn";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { cn } from "@/lib/utils";

export function SkillsSection() {
  return (
    <section id="skills" className="bg-[#0f1420] px-4 py-24 light:bg-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <SectionHeading
          label="skills"
          heading="What I Work With"
          align="center"
        />

        <FadeIn y={28}>
          <DisplayCards
            cards={[
              {
                icon: <Brain className="size-4" />,
                title: "ML & Deep Learning",
                description: "PyTorch · Scikit-Learn · Feature Engineering",
                date: "Primary stack",
                iconClassName: "text-blue-300",
                titleClassName: "text-blue-300",
                className: "rotate-[-6deg] hover:-translate-y-10",
              },
              {
                icon: <Database className="size-4" />,
                title: "LLM & RAG Systems",
                description: "Vector DBs · LLM APIs · Embeddings · Agents",
                date: "Growing expertise",
                iconClassName: "text-indigo-300",
                titleClassName: "text-indigo-300",
                className:
                  "translate-x-8 translate-y-10 rotate-[4deg] hover:-translate-y-8 sm:translate-x-16",
              },
              {
                icon: <Cloud className="size-4" />,
                title: "MLOps & Cloud",
                description: "Docker · FastAPI · GCP · Azure · CI/CD",
                date: "Production mindset",
                iconClassName: "text-violet-300",
                titleClassName: "text-violet-300",
                className:
                  "translate-x-14 translate-y-20 rotate-[10deg] hover:-translate-y-6 sm:translate-x-32",
              },
            ]}
          />
        </FadeIn>

        <div className="mt-16 grid gap-5">
          {skillGroups.map((group, groupIndex) => (
            <FadeIn
              key={group.label}
              delay={groupIndex * 0.04}
              y={18}
              className="grid gap-4 rounded-2xl border border-slate-800 bg-[#080b12]/70 p-5 light:border-slate-200 light:bg-slate-50 md:grid-cols-[180px_1fr]"
            >
              <div className="mono text-sm font-medium text-blue-400">
                {group.label}
              </div>
              <div className="flex flex-wrap gap-2">
                {group.skills.map((skill, skillIndex) => (
                  <span
                    key={skill}
                    className={cn(
                      "mono rounded-full border border-slate-800 bg-[#0f1420] px-3 py-1 text-sm text-slate-400 light:border-slate-200 light:bg-white light:text-slate-600",
                      skillIndex % 5 === 0 && "border-blue-500/25",
                    )}
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}
