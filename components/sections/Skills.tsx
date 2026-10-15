import { Fragment } from "react";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/Reveal";
import { Marquee } from "@/components/sections/Marquee";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { marqueeRows, skillGroups } from "@/lib/profile";

export function Skills() {
  return (
    <section id="skills" aria-labelledby="skills-title" className="py-16 md:py-24">
      <div className="page">
        <SectionHeader
          id="skills"
          index="03"
          label="Skills"
          title={
            <>
              Tools I <em className="serif-em">build</em> with.
            </>
          }
          intro="The languages, frameworks and infrastructure behind the work above — from training and evaluation to serving, monitoring and the cloud underneath."
        />
      </div>

      <Reveal>
        <Marquee rows={marqueeRows} />
      </Reveal>

      <div className="page mt-16 md:mt-24">
        <Stagger as="dl" className="border-t" gap={0.05}>
          {skillGroups.map((group) => (
            <StaggerItem
              key={group.label}
              className="group grid gap-2 border-b py-5 md:grid-cols-12 md:gap-10 md:py-6"
            >
              <dt className="eyebrow pt-[3px] transition-colors duration-300 group-hover:text-accent-text md:col-span-3">
                {group.label}
              </dt>
              <dd className="text-[15px] leading-relaxed text-fg/85 md:col-span-9">
                {/*
                  Items never break inside themselves on wider screens; the
                  real space after each separator is where lines may break.
                */}
                {group.items.map((item, i) => (
                  <Fragment key={item}>
                    {i > 0 ? (
                      <>
                        <span aria-hidden="true" className="ml-2 mr-1 text-subtle">
                          /
                        </span>{" "}
                      </>
                    ) : null}
                    <span className="sm:whitespace-nowrap">{item}</span>
                    {i < group.items.length - 1 ? <span className="sr-only">, </span> : null}
                  </Fragment>
                ))}
              </dd>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
