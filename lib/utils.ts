import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Next.js prefixes `basePath` onto its own routes and build assets, but not
 * onto raw strings in `href`/`src`. Anything served from `public/` has to be
 * put through here, or it 404s when the site is deployed under a repository
 * subpath such as GitHub Pages.
 *
 * Set NEXT_PUBLIC_BASE_PATH (e.g. "/venkat-portfolio") at build time; leave it
 * unset for root deployments like Vercel.
 */
export function asset(path: string): string {
  const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  if (!base) return path;
  return `${base.replace(/\/$/, "")}${path.startsWith("/") ? path : `/${path}`}`;
}
