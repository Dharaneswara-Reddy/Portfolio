import { Reveal, Stagger, StaggerItem } from "@/components/motion/Reveal";
import { ProjectCard } from "@/components/sections/ProjectCard";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { moreProjects, projects } from "@/lib/profile";

export function Work() {
  return (
    <section id="work" aria-labelledby="work-title" className="py-16 md:py-24">
      <div className="page">
        <SectionHeader
          id="work"
          index="02"
          label="Selected work"
          title={
            <>
              Systems, not just <em className="serif-em">notebooks</em>.
            </>
          }
          intro="Each one taken past the prototype: evaluated against real baselines, deployed, and covered by tests — with the numbers to show for it."
          aside={<p className="eyebrow tabular hidden text-subtle sm:block">2025 — 2026</p>}
        />

        <div>
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>

        <div className="mt-16 md:mt-24">
          <Reveal className="flex items-baseline justify-between gap-6 border-t pt-5">
            <h3 className="eyebrow">Also built</h3>
            <p className="eyebrow tabular text-subtle">Go · PostgreSQL · Azure</p>
          </Reveal>
          <Stagger className="mt-8 grid gap-4 md:grid-cols-2">
            {moreProjects.map((project) => (
              <StaggerItem
                key={project.id}
                className="flex flex-col rounded-2xl border bg-surface/60 p-6 transition-[border-color,background-color] duration-300 hover:border-fg/20 hover:bg-surface md:p-7"
              >
                <div className="flex items-start justify-between gap-4">
                  <h4 className="text-xl font-medium leading-tight tracking-[-0.025em]">{project.name}</h4>
                  <span className="pt-1 font-mono text-[11px] text-muted tabular">{project.year}</span>
                </div>
                <p className="mt-3 text-[15px] leading-relaxed text-muted">{project.summary}</p>
                <div className="mt-auto pt-6">
                  <div className="flex flex-col gap-1.5 border-t border-dashed border-fg/[0.12] pt-4">
                    <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-fg/80 tabular">
                      {project.figure}
                    </p>
                    <p className="font-mono text-[11px] text-muted">{project.stack.join(" · ")}</p>
                  </div>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </div>
    </section>
  );
}
