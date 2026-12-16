# CLAUDE.md

Guidance for Claude Code when working in this repository.

## Project

Personal portfolio of Abdulrahman Al-Janabi. One page, React 19 + Vite, pre-rendered to
static HTML at build time for SEO, deployed to GitHub Pages from the `gh-pages` branch.

## Commands

- `npm run dev`: dev server (http://localhost:5173/janabi-protfolio/)
- `npm run build`: `vite build`, then an SSR build of `src/entry-server.jsx`, then
  `scripts/prerender.js` injects the rendered HTML into `build/index.html` and writes
  `sitemap.xml` and `robots.txt`
- `npm run preview`: serve `build/`
- `npm test`: Vitest (`src/App.test.jsx`, `chat/handler.test.js`)
- `npm run og`: regenerate `public/og-image.png` and icons (needs local Chrome, macOS `sips`)
- `npm run deploy`: build and publish to `gh-pages`

## Architecture

- Content lives in `src/data/profile.js`. Components render it; `src/seo.js` turns it into
  meta tags and JSON-LD, injected into `index.html` by a small plugin in `vite.config.js`.
- `site.config.js` holds `SITE_URL`; Vite's `base` and every absolute URL derive from it.
- `src/entry-client.jsx` hydrates when the root has pre-rendered markup, otherwise renders
  (dev mode).
- The hero's three.js scene (`src/three/laptopScene.js`) is loaded with `import()` inside a
  `useEffect` and returns `dispose()`; keep it free of module-level side effects so the SSR
  build and React StrictMode stay clean.
- Anything that must differ between server and client (timers, `matchMedia`, three.js)
  belongs in `useEffect`, or hydration will mismatch.
- Chatbot: `chat/handler.js` (web-standard Request/Response) holds the OpenRouter call and
  the system prompt; it runs in `chat/worker.js` (Cloudflare Worker, production) and in a
  dev-only middleware in `vite.config.js` (key from `.env`). `chat/resume.md` is its only
  knowledge. Never put the key in client code or a `VITE_` variable. `src/components/Chat.jsx`
  renders only when `CHAT_API_URL` (site.config.js) is set, or in dev.

## Design rules

- Design source: the owner's single-file design (white studio look, green accent, Space
  Grotesk / Inter / JetBrains Mono, 3D laptop hero). Tokens are in `src/styles/tokens.css`,
  stamped with the Hallmark macrostructure; components reference tokens only, never raw
  colours or font names.
- Filled green surfaces under white text use `--color-accent-deep` (5.4:1); the brighter
  `--color-accent` is for dots, bars and highlights only.
- Keep one `h1` (name + role + headline). Section headings are `h2`.
