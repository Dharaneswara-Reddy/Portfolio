import { Reveal, Stagger, StaggerItem } from "@/components/motion/Reveal";
import { Timeline } from "@/components/sections/Timeline";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { experience, recognition } from "@/lib/profile";

export function Experience() {
  return (
    <section id="experience" aria-labelledby="experience-title" className="py-16 md:py-24">
      <div className="page">
        <SectionHeader
          id="experience"
          index="01"
          label="Experience"
          title={
            <>
              The path <em className="serif-em">so far</em>.
            </>
          }
          intro="An internship, a published paper and the degree underneath them — followed by the hackathons and roles along the way."
        />

        <Timeline items={experience} />

        <div className="mt-24 md:mt-32">
          <Reveal className="flex items-baseline justify-between gap-6 border-t pt-5">
            <h3 className="eyebrow">Recognition</h3>
            <p className="eyebrow hidden text-subtle sm:block">Hackathons · Leadership · Practice</p>
          </Reveal>
          <Stagger as="ul" className="grid md:grid-cols-2 md:gap-x-10" gap={0.06}>
            {recognition.map((item) => (
              <StaggerItem as="li" key={item.event} className="border-b py-6 md:py-7">
                <p className="eyebrow text-accent-text">{item.title}</p>
                <p className="mt-2.5 text-lg font-medium leading-snug tracking-[-0.02em]">{item.event}</p>
                <p className="mt-1.5 text-[15px] leading-relaxed text-muted">{item.detail}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </div>
    </section>
  );
}
