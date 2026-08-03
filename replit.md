# Capelli — Frizerski salon

Produkcijski statički web za frizerski salon Capelli, Makarska (HR). Plain HTML/CSS/ES-module JS, built with Vite, no framework.

## Run & Operate

- `pnpm --filter @workspace/capelli run dev` — start Vite dev server (workflow: `artifacts/capelli: web`)
- `pnpm --filter @workspace/capelli run build` — production build → `artifacts/capelli/dist/public/`
- `pnpm --filter @workspace/capelli run serve` — preview the production build locally
- `pnpm run typecheck` — typecheck vite.config.ts (only file in tsconfig scope)

## Stack

- pnpm workspace · Node.js 24 · Vite 7 · plain HTML + CSS + ES modules
- No framework (no React, no Tailwind, no component library)
- Build output: static HTML + hashed assets in `dist/public/`

## Where things live

```
artifacts/capelli/
  index.html              — single-page HTML entry point (Vite processes this)
  public/
    assets/
      css/                — base.css · layout.css · components.css · responsive.css
      favicon.svg         — inline SVG favicon
      images/             — all images (placeholder paths; replace before launch)
  src/
    js/
      config.js           — ★ source of truth for all business data (phone, hours, social links)
      main.js             — runtime: config injection · mobile nav · scroll reveal · booking form
  vite.config.ts          — Vite config (PORT / BASE_PATH injected by workflow)
  tsconfig.json           — TS config scoped to vite.config.ts only
```

## Architecture decisions

- **Config-driven HTML** — all business details (phone, hours, social URLs) live in `src/js/config.js` and are written into the DOM at runtime. Static fallbacks in `index.html` serve crawlers without JS.
- **Plain HTML entry** — `index.html` at the artifact root is the Vite entry point. JS is in `src/js/` (Vite-processed as an ES module bundle). CSS is in `public/assets/css/` (copied as-is, not bundled).
- **No JS framework** — the site is content-first; React/Tailwind/shadcn were scaffolded by the template and removed entirely.
- **JSON-LD updated at runtime** — the static `<script type="application/ld+json">` block in `<head>` contains placeholder fallback data for HTML-only crawlers; `applyBusinessConfig()` overwrites it from `config.js` on DOMContentLoaded.

## Product

Hair salon landing page: hero · about (story) · services with pricing · product shop teaser · booking enquiry form · Google reviews call-out · Instagram gallery · contact with map · sticky mobile CTA bar.

## User preferences

- Hero section redesigned (July 2026): heading, subheading text, botanical decoration, and gradient overlay are the approved hero design. Other sections remain frozen.
- All sections except hero: colors, typography, spacing, layout, and animations are frozen.
- All business content is managed through `src/js/config.js` only.

## Gotchas

- **Placeholder values in config.js** — `src/js/config.js` ships with `+385XXXXXXXX` placeholder phone/WhatsApp values. `main.js` logs a `console.warn` in the browser when placeholders are detected. **Update `config.js` before publishing.**
- CSS files are in `public/assets/css/` and served as-is (not processed by Vite). JS files are in `src/js/` and ARE bundled/processed by Vite.
- `PORT` and `BASE_PATH` are injected by the Replit workflow. `vite build` falls back to port 4173 / base `/` when they are absent (e.g., CI).
- All image paths (`assets/images/*.jpg`) are placeholders — replace before launch.
