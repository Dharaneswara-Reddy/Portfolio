/**
 * Canonical origin for metadata, robots and the sitemap.
 *
 * Resolved at build time rather than hardcoded, because a stale literal here
 * silently points canonical tags, OpenGraph URLs and the sitemap at a domain
 * that may not be yours.
 *
 * Order of preference:
 *   1. NEXT_PUBLIC_SITE_URL   — set this once a custom domain is attached.
 *   2. VERCEL_PROJECT_PRODUCTION_URL — injected by Vercel, always the
 *      project's stable production domain (not the per-deployment URL).
 *   3. localhost              — local development.
 */
function resolveSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit.replace(/\/$/, "");

  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercel) return `https://${vercel}`;

  return "http://localhost:3000";
}

export const siteUrl = resolveSiteUrl();

/** Bare host, for display in the OpenGraph card. */
export const siteHost = siteUrl.replace(/^https?:\/\//, "");
