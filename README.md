# Venkat Portfolio

Personal portfolio for Venkata Dharaneswara Reddy Palle, built with Next.js 14, TypeScript, Tailwind CSS, Framer Motion, and Three.js.

## Live Deployment

Recommended host: Vercel.

After deployment, update the production URL in:

- `app/sitemap.ts`
- `app/robots.ts`
- `app/layout.tsx`
- `README.md`

Current target URL:

```text
https://venkat-portfolio.vercel.app
```

## Tech Stack

- Next.js 14 App Router
- React 18
- TypeScript
- Tailwind CSS
- Framer Motion
- Three.js WebGL hero background
- PWA manifest and SEO routes

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Production Checks

Run these before pushing changes:

```bash
npm run typecheck
npm run lint
npm run build
```

Optional bundle analysis:

```bash
npm run analyze
```

## Deploying To Vercel

1. Push this repository to GitHub.
2. Go to Vercel and import `Dharaneswara-Reddy/Portfolio`.
3. Keep the default Next.js settings.
4. Click Deploy.

Vercel will deploy every future push to the default branch automatically.

## GitHub Remote

```bash
git remote add origin https://github.com/Dharaneswara-Reddy/Portfolio.git
git branch -M main
git push -u origin main
```

## Device QA Targets

Test the deployed site on:

- 360px Android phone
- 375px iPhone SE
- 393px modern iPhone
- 768px tablet portrait
- 1024-1366px tablet/laptop
- 1920px desktop
- 2560px large desktop

## License

MIT License. See `LICENSE`.
