import { Reveal } from "./Reveal";
import { cn } from "@/lib/utils";

interface ChapterProps {
  id: string;
  /** Position in the journey; used by the scroll-to-camera mapping. */
  index: number;
  children: React.ReactNode;
  className?: string;
  /** Tall sections give the camera more room to travel through the chapter. */
  minHeight?: string;
}

/**
 * A chapter of the journey. The `id` doubles as the anchor target and as the
 * key the camera controller uses to measure scroll progress, so every chapter
 * must be a direct, measurable block in the document.
 */
export function Chapter({
  id,
  index,
  children,
  className,
  minHeight = "min-h-screen",
}: ChapterProps) {
  return (
    <section
      id={id}
      data-chapter={index}
      aria-labelledby={`${id}-heading`}
      className={cn(
        // Left padding at lg+ clears the fixed chapter rail.
        "relative flex w-full flex-col justify-center px-5 py-24 sm:px-8 lg:py-28 lg:pl-44 lg:pr-16 xl:pl-52 xl:pr-24",
        minHeight,
        className,
      )}
    >
      {children}
    </section>
  );
}

interface ChapterLabelProps {
  index: string;
  code: string;
  className?: string;
}

/** The small mission-style eyebrow above each chapter heading. */
export function ChapterLabel({ index, code, className }: ChapterLabelProps) {
  return (
    <Reveal y={14} className={cn("flex items-center gap-3", className)}>
      <span className="mono text-[0.68rem] tracking-[0.3em] text-slate-500">{index}</span>
      <span aria-hidden="true" className="h-px w-8 bg-slate-700" />
      <span className="mono text-[0.62rem] uppercase tracking-[0.3em] text-sky-300/80">
        {code}
      </span>
    </Reveal>
  );
}

/** Small uppercase metadata pair used across the chapters. */
export function DataPoint({
  label,
  value,
  detail,
  className,
}: {
  label: string;
  value: string;
  detail?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "border-l border-slate-100/12 pl-4 transition-colors duration-300 hover:border-sky-300/50",
        className,
      )}
    >
      <div className="mono text-[0.58rem] uppercase tracking-[0.26em] text-slate-500">
        {label}
      </div>
      <div className="mt-2 text-lg font-medium text-slate-100">{value}</div>
      {detail ? (
        <div className="mono mt-1 text-[0.66rem] text-slate-500">{detail}</div>
      ) : null}
    </div>
  );
}
