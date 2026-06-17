import { RadioTower } from "lucide-react";
import { FadeIn } from "@/components/shared/FadeIn";
import { SectionHeading } from "@/components/shared/SectionHeading";

const education = [
  {
    year: "2023",
    title: "B.Tech AI & Data Science",
    place: "Amrita Vishwa Vidyapeetham, Bengaluru",
    result: "CGPA: 8.37",
  },
  {
    year: "2021",
    title: "Higher Secondary",
    place: "Narayana College, Hyderabad",
    result: "95.5%",
  },
];

export function ExperienceSection() {
  return (
    <section id="experience" className="bg-[#0f1420] px-4 py-20 light:bg-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <SectionHeading
          label="experience"
          heading="Beyond the Code"
          align="center"
        />

        <FadeIn y={28}>
          <div className="relative overflow-hidden rounded-2xl border border-slate-800 bg-[#080b12] p-6 shadow-2xl shadow-slate-950/20 light:border-slate-200 light:bg-slate-50 sm:p-8">
            <div className="absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-blue-500 via-indigo-500 to-emerald-400" />
            <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
              <div>
                <div className="mb-5 grid size-12 place-items-center rounded-full border border-blue-500/30 bg-blue-500/10 text-blue-300">
                  <RadioTower className="size-5" />
                </div>
                <h3 className="text-2xl font-semibold text-slate-50 light:text-slate-950">
                  IEEE CIS Club
                </h3>
                <p className="mt-2 text-slate-400 light:text-slate-600">
                  Publicity Chair / Senior Executive
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  Amrita Vishwa Vidyapeetham - 2023 to Present
                </p>
              </div>

              <div className="grid gap-4 text-slate-400 light:text-slate-600">
                {[
                  "Led social media and campus outreach campaigns, improving event visibility.",
                  "Headed the PR team coordinating communication across student communities.",
                  "Executed promotional strategies across digital marketing and class outreach.",
                ].map((item) => (
                  <div key={item} className="flex gap-3">
                    <span className="mono mt-0.5 text-blue-400">-&gt;</span>
                    <p className="leading-7">{item}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </FadeIn>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {education.map((item, index) => (
            <FadeIn key={item.title} delay={index * 0.1} y={18}>
              <div className="relative rounded-2xl border border-slate-800 bg-[#080b12]/70 p-6 light:border-slate-200 light:bg-slate-50">
                <div className="mb-4 flex items-center gap-3">
                  <span className="grid size-9 place-items-center rounded-full border border-blue-500/30 bg-blue-500/10 text-sm font-semibold text-blue-300">
                    {item.year}
                  </span>
                  <div className="h-px flex-1 bg-gradient-to-r from-blue-500/60 to-transparent" />
                </div>
                <h3 className="text-lg font-semibold text-slate-50 light:text-slate-950">
                  {item.title}
                </h3>
                <p className="mt-2 text-slate-400 light:text-slate-600">
                  {item.place}
                </p>
                <p className="mono mt-4 text-sm text-blue-300">{item.result}</p>
              </div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}
