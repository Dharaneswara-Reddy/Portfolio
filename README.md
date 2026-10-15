# Venkat Palle — Portfolio

Personal portfolio for Venkata Dharaneswara Reddy Palle, AI & ML engineer.
Built with Next.js 16 (App Router), React 18, TypeScript, Tailwind CSS and
Framer Motion.

## Design

A minimal, editorial system in two themes — warm paper and ink — with a single
signal-orange accent reserved for the emphasised word, live indicators and
focus rings. The recurring motif is measurement: every section opens on a
graduated ruler, the hero carries an instrument readout of real figures, and
each project shows its architecture as a live trace.

- **Type:** Geist (text), Geist Mono (labels, figures), Instrument Serif italic
  (one accent word per heading).
- **Themes:** light and dark follow the system by default; the toggle reveals
  the new theme in a circle from the button where view transitions exist.
- **Motion:** scroll reveals, a two-row skills marquee travelling in opposite
  directions (slows on hover, reacts to scroll speed, pausable), count-up
  figures, pipeline traces and a scroll-linked timeline. Everything respects
  `prefers-reduced-motion`.

## Content

Every fact on the site lives in [`lib/profile.ts`](lib/profile.ts). The source
of truth is the job-search workspace in `~/Documents/AutoJobFinderAndApplier`
(`config/profile.yaml`, `config/skills_inventory.yaml`,
`templates/resume/base.tex` and the Naukri profile). Change a fact there first,
then mirror it here.

The résumé served from `public/Venkata_Palle_Resume.pdf` is the one-page AI/ML
version from that workspace.

Brand logos in [`lib/brand-icons.ts`](lib/brand-icons.ts) are generated from
Simple Icons (CC0) and, for AWS and Azure, Devicon (MIT).

## Local development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Checks

Run these before pushing:

```bash
npm run typecheck
npm run lint
npm run build
```

Optional bundle analysis:

```bash
npm run analyze
```

## Deployment

Vercel, with the default Next.js settings. Set `NEXT_PUBLIC_SITE_URL` once a
custom domain is attached so canonical URLs, the sitemap and the share card
point at it (see [`lib/site.ts`](lib/site.ts)). To deploy under a sub-path such
as GitHub Pages, set `NEXT_PUBLIC_BASE_PATH`.

## License

MIT. See `LICENSE`.
