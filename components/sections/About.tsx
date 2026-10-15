import { Reveal, Stagger, StaggerItem } from "@/components/motion/Reveal";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { about } from "@/lib/profile";

export function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="py-16 md:py-24">
      <div className="page">
        <SectionHeader
          id="about"
          index="04"
          label="About"
          title={
            <>
              Past the <em className="serif-em">notebook</em>.
            </>
          }
        />

        <div className="grid gap-14 md:grid-cols-12 md:gap-10">
          <div className="md:col-span-7">
            <Reveal>
              <p className="text-[clamp(1.3rem,1.1rem+0.7vw,1.65rem)] leading-[1.45] tracking-[-0.018em]">
                {about.lead}
              </p>
            </Reveal>
            <Stagger className="mt-8 space-y-5 text-[17px] leading-[1.7] text-muted" gap={0.08}>
              {about.paragraphs.map((paragraph) => (
                <StaggerItem as="p" key={paragraph}>
                  {paragraph}
                </StaggerItem>
              ))}
            </Stagger>
          </div>

          <Stagger as="dl" className="border-t md:col-span-4 md:col-start-9 md:self-start" gap={0.06}>
            {about.facts.map((fact) => (
              <StaggerItem key={fact.label} className="border-b py-5">
                <dt className="eyebrow">{fact.label}</dt>
                <dd className="mt-2 text-[17px] font-medium tracking-[-0.01em]">{fact.value}</dd>
                <dd className="mt-0.5 text-sm text-muted">{fact.note}</dd>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </div>
    </section>
  );
}
