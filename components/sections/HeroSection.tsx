"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowDown, Download, ExternalLink } from "lucide-react";
import { profile } from "@/lib/profile";
import { FadeIn } from "@/components/shared/FadeIn";
import { LiquidButton } from "@/components/ui/liquid-glass-button";
import { WebGLShader } from "@/components/ui/web-gl-shader";

const TRAINING_DURATION_MS = 4000;
const INITIAL_TRAINING_PROGRESS = 47;

function getTrainingMetrics(progress: number) {
  const clamped = Math.max(0, Math.min(100, progress));

  return {
    progress: Math.round(clamped),
    epoch: Math.max(1, Math.round(clamped)),
    loss: (0.8 - (clamped / 100) * 0.7688).toFixed(4),
    accuracy: (0.5 + (clamped / 100) * 0.4841).toFixed(4),
    blocks: Math.max(0, Math.min(20, Math.round(clamped / 5))),
  };
}

export function HeroSection() {
  const [metrics, setMetrics] = useState(() =>
    getTrainingMetrics(INITIAL_TRAINING_PROGRESS),
  );

  useEffect(() => {
    let frameId = 0;
    const startedAt =
      performance.now() -
      (INITIAL_TRAINING_PROGRESS / 100) * TRAINING_DURATION_MS;

    const tick = () => {
      const elapsed = performance.now() - startedAt;
      const progress = ((elapsed % TRAINING_DURATION_MS) / TRAINING_DURATION_MS) * 100;

      setMetrics(getTrainingMetrics(progress));
      frameId = window.requestAnimationFrame(tick);
    };

    frameId = window.requestAnimationFrame(tick);

    return () => window.cancelAnimationFrame(frameId);
  }, []);

  const terminalBar = useMemo(() => {
    const filled = "█".repeat(metrics.blocks);
    const empty = "░".repeat(20 - metrics.blocks);
    return `${filled}${empty}`;
  }, [metrics.blocks]);

  return (
    <section
      id="home"
      className="relative isolate flex min-h-screen items-center justify-center overflow-hidden bg-[#080b12] px-4 py-28 light:bg-slate-50 sm:px-6 lg:px-8"
    >
      <WebGLShader className="opacity-100 transition-opacity duration-500 light:opacity-0" />
      <div className="dot-grid absolute inset-0 -z-10 opacity-20 light:opacity-[0.12]" />
      <div className="absolute left-0 top-1/4 -z-10 h-px w-full blue-flow-line opacity-50 light:opacity-[0.15]" />
      <div className="absolute bottom-1/4 left-0 -z-10 h-px w-full blue-flow-line opacity-30 light:opacity-20" />
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_50%_42%,rgba(59,130,246,0.18),transparent_36%),linear-gradient(180deg,rgba(8,11,18,0.42),#080b12_92%)] light:bg-[linear-gradient(115deg,rgba(96,165,250,0.16),transparent_34%),linear-gradient(245deg,rgba(16,185,129,0.12),transparent_38%),linear-gradient(180deg,#f8fafc_0%,#edf5ff_46%,#ffffff_100%)]" />

      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col items-center text-center">
        <FadeIn delay={0.1} y={18}>
          <span className="mono inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-4 py-2 text-xs font-medium text-emerald-300 shadow-green-glow light:text-emerald-700">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex size-2 rounded-full bg-emerald-400" />
            </span>
            {profile.availability}
          </span>
        </FadeIn>

        <FadeIn delay={0.2} y={40} className="mt-8">
          <h1 className="max-w-5xl text-[clamp(2.5rem,7vw,6rem)] font-bold leading-[0.98] text-slate-50 light:text-slate-950">
            Building{" "}
            <span className="glow-text block sm:inline">
              Intelligent Systems
            </span>{" "}
            That Scale
          </h1>
        </FadeIn>

        <FadeIn delay={0.4} y={20}>
          <p className="mono mt-6 text-sm text-slate-400 light:text-slate-600 sm:text-lg">
            ML Engineer <span className="text-blue-400">&middot;</span> RAG
            Pipelines <span className="text-blue-400">&middot;</span> MLOps{" "}
            <span className="text-blue-400">&middot;</span> LLM Systems
          </p>
        </FadeIn>

        <FadeIn delay={0.5} y={18} className="mt-8 w-full max-w-3xl">
          <div className="rounded-2xl border border-slate-800 bg-[#0a0f1a]/88 p-4 text-left shadow-2xl shadow-blue-950/20 backdrop-blur light:border-slate-200 light:bg-white/90 light:shadow-blue-200/30">
            <div className="mono flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.72rem] text-slate-400 light:text-slate-500 sm:text-sm">
              <span className="text-blue-300 light:text-blue-600">$ python train.py</span>
              <span>Epoch {metrics.epoch}/100</span>
              <span className="hidden text-blue-300 sm:inline">
                [{terminalBar}]
              </span>
              <span>{metrics.progress}%</span>
              <span>loss: {metrics.loss}</span>
              <span>acc: {metrics.accuracy}</span>
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-900 light:bg-slate-200">
              <div
                style={{ width: `${metrics.progress}%` }}
                className="h-full rounded-full bg-gradient-to-r from-blue-500 via-indigo-500 to-emerald-400 shadow-[0_0_18px_rgba(59,130,246,0.55)] transition-[width] duration-75"
              />
            </div>
          </div>
        </FadeIn>

        <FadeIn
          delay={0.65}
          y={20}
          className="mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row"
        >
          <LiquidButton asChild size="xl" className="w-full sm:w-auto">
            <a href="#projects">
              <ArrowDown className="size-5" />
              View My Work
            </a>
          </LiquidButton>
          <LiquidButton
            asChild
            size="xl"
            className="w-full border-blue-500/30 text-blue-300 sm:w-auto light:text-blue-700"
          >
            <a href={profile.resumePath} download>
              <Download className="size-5" />
              Download Resume
            </a>
          </LiquidButton>
          <LiquidButton
            asChild
            size="xl"
            className="w-full border-emerald-400/25 text-emerald-300 sm:w-auto light:text-emerald-700"
          >
            <a href={profile.githubUrl} target="_blank" rel="noreferrer">
              <ExternalLink className="size-5" />
              GitHub
            </a>
          </LiquidButton>
        </FadeIn>

        <FadeIn delay={0.8} y={18} className="mt-12 w-full max-w-2xl">
          <div className="grid grid-cols-3 divide-x divide-slate-800 rounded-2xl border border-slate-800 bg-[#0a0f1a]/60 p-4 backdrop-blur light:divide-slate-200 light:border-slate-200 light:bg-white/85 light:shadow-xl light:shadow-blue-100/70 sm:p-6">
            {[
              { value: profile.cgpa, label: "CGPA" },
              { value: "4", label: "Projects" },
              { value: "3", label: "Cloud Platforms" },
            ].map((stat) => (
              <div key={stat.label} className="px-2 text-center">
                <div className="glow-text text-2xl font-bold sm:text-3xl">
                  {stat.value}
                </div>
                <div className="mt-1 text-xs text-slate-500 sm:text-sm">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
