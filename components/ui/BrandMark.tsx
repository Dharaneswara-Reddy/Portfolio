import type { SVGProps } from "react";
import { brandIcons, type BrandSlug } from "@/lib/brand-icons";

type BrandMarkProps = { slug: BrandSlug } & Omit<SVGProps<SVGSVGElement>, "viewBox">;

/** A single-colour brand logo that takes its colour from `currentColor`. */
export function BrandMark({ slug, ...props }: BrandMarkProps) {
  const icon = brandIcons[slug];
  return (
    <svg
      viewBox={icon.viewBox}
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <path d={icon.path} />
    </svg>
  );
}
