import { profile } from "@/lib/profile";
import { FadeIn } from "@/components/shared/FadeIn";
import { SectionHeading } from "@/components/shared/SectionHeading";

const terminalLines = [
  { prompt: "$", command: "whoami" },
  { output: profile.name },
  { spacer: true },
  { prompt: "$", command: "cat info.json" },
  { output: "{" },
  { output: '  "role": "ML Engineer",' },
  { output: '  "college": "Amrita, Bengaluru",' },
  { output: '  "batch": "2023-27",' },
  { output: '  "cgpa": 8.37,' },
  { output: '  "location": "Bengaluru, India",' },
  { output: '  "available": true' },
  { output: "}" },
];

export function AboutSection() {
  return (
    <section
      id="about"
      className="dot-grid bg-[#080b12] px-4 py-24 light:bg-slate-50 sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-7xl">
        <SectionHeading label="about" heading="Who I Am" />

        <div className="grid gap-12 lg:grid-cols-[1fr_1.05fr] lg:items-center">
          <FadeIn y={28} className="max-w-2xl space-y-6">
            <p className="text-lg leading-8 text-slate-400 light:text-slate-600">
              I am a B.Tech student in Artificial Intelligence & Data Science
              at Amrita Vishwa Vidyapeetham, Bengaluru, with a CGPA of 8.37.
            </p>
            <p className="text-lg leading-8 text-slate-400 light:text-slate-600">
              I build production-grade ML systems, from drift-aware retraining
              pipelines to multilingual RAG applications. I care about the full
              lifecycle: clean data, reliable inference, and systems that do not
              break at 3 AM.
            </p>
            <p className="text-lg leading-8 text-slate-400 light:text-slate-600">
              Currently: Publicity Chair at IEEE CIS Club. Always: learning
              something I did not know yesterday.
            </p>
          </FadeIn>

          <FadeIn delay={0.15} y={28}>
            <div className="mono overflow-hidden rounded-2xl border border-slate-800 bg-[#0a0f1a] p-5 text-sm shadow-2xl shadow-blue-950/20 light:border-slate-200 light:bg-white sm:p-6">
              <div className="mb-5 flex items-center justify-between border-b border-slate-800 pb-4 light:border-slate-200">
                <span className="text-slate-500">venkat@portfolio:~</span>
                <div className="flex gap-2">
                  <span className="size-3 rounded-full bg-rose-400" />
                  <span className="size-3 rounded-full bg-amber-400" />
                  <span className="size-3 rounded-full bg-emerald-400" />
                </div>
              </div>
              <div className="space-y-2">
                {terminalLines.map((line, index) => {
                  if ("spacer" in line) {
                    return <div key={index} className="h-3" />;
                  }

                  if ("prompt" in line) {
                    return (
                      <div key={index} className="flex gap-2">
                        <span className="text-blue-400">{line.prompt}</span>
                        <span className="text-slate-300 light:text-slate-700">
                          {line.command}
                        </span>
                      </div>
                    );
                  }

                  return (
                    <div
                      key={index}
                      className="pl-5 text-slate-500 light:text-slate-600"
                    >
                      {line.output}
                    </div>
                  );
                })}
                <div className="flex gap-2 pt-2">
                  <span className="text-blue-400">$</span>
                  <span className="animate-blink text-blue-300">█</span>
                </div>
              </div>
            </div>
          </FadeIn>
        </div>
      </div>
    </section>
  );
}
