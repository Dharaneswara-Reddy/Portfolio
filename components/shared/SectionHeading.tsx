import { FadeIn } from "@/components/shared/FadeIn";
import { cn } from "@/lib/utils";

type SectionHeadingProps = {
  label: string;
  heading: string;
  className?: string;
  align?: "left" | "center";
};

export function SectionHeading({
  label,
  heading,
  className,
  align = "left",
}: SectionHeadingProps) {
  return (
    <FadeIn
      className={cn(
        "mb-12",
        align === "center" && "mx-auto max-w-3xl text-center",
        className,
      )}
    >
      <p className="mono mb-3 text-sm font-medium text-blue-400">
        {"< "}
        {label}
        {" />"}
      </p>
      <h2 className="text-[clamp(1.75rem,4vw,3.5rem)] font-bold leading-tight text-slate-50 light:text-slate-950">
        {heading}
      </h2>
    </FadeIn>
  );
}
