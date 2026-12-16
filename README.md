# Abdulrahman Al-Janabi · Portfolio

The personal site of Abdulrahman Al-Janabi, senior full-stack software engineer in Calgary, AB.
Live at <https://janabi.github.io/janabi-protfolio/>.

The first screen is a 3D laptop built in three.js: its lid opens, the screen types the
FastAPI matcher behind T-Vendor, and you can drag to turn it or click to take it apart.
Below it: about, selected work, experience, skills, education and contact.

## Stack

- React 19, built with Vite.
- Pre-rendered at build time: `build/index.html` already contains every heading, paragraph
  and link, so search engines and link previews read the page without running JavaScript.
  React then attaches to that HTML in the browser.
- three.js r128, loaded with `import()` after the page is interactive, so it never delays
  the first paint.
- Space Grotesk, Inter and JetBrains Mono, self-hosted through Fontsource (no Google Fonts
  requests).

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server at `http://localhost:5173/janabi-protfolio/` |
| `npm run build` | Client build, server build, then `scripts/prerender.js` writes the static HTML, `sitemap.xml` and `robots.txt` into `build/` |
| `npm run preview` | Serves `build/` at `http://localhost:4173/janabi-protfolio/` |
| `npm test` | Vitest: checks the pre-rendered HTML, the search metadata and the chatbot server |
| `npm run og` | Re-renders `public/og-image.png` and the icons with headless Chrome (macOS) |
| `npm run deploy` | Builds and pushes `build/` to the `gh-pages` branch |

## Where things live

- `src/data/profile.js`: every word on the page. Edit content here.
- `src/seo.js`: title, description, Open Graph, Twitter card and JSON-LD (`Person`,
  `WebSite`, `ProfilePage`), all built from `profile.js`.
- `site.config.js`: the public URL. Canonical links, the sitemap and Vite's `base` path
  all come from it.
- `src/styles/tokens.css`: colours, type, spacing and motion. Components use these tokens
  only.
- `src/three/laptopScene.js`: the 3D laptop.
- `scripts/og/`: HTML templates for the social preview image and the app icons.

## Chatbot ("Ask my resume")

A chat panel where visitors ask about my experience. It answers only from
`chat/resume.md`, using `meta/muse-ember-1.1:free` on [OpenRouter](https://openrouter.ai).

GitHub Pages only serves static files, so the OpenRouter key can't live in the page (anyone
could copy it). Questions go to a small server instead, which adds the resume, calls
OpenRouter and streams the answer back:

| File | What it is |
| --- | --- |
| `chat/resume.md` | What the bot knows. Edit this to change its answers. `<!-- comments -->` are stripped. |
| `chat/handler.js` | The server logic: input limits, system prompt, OpenRouter call, streaming. |
| `chat/worker.js`, `chat/wrangler.toml` | The Cloudflare Worker that runs `handler.js` in production. |
| `src/components/Chat.jsx` | The floating button and panel. |

**Run it locally**

1. Create a key at <https://openrouter.ai/settings/keys>.
2. `cp .env.example .env` and set `OPENROUTER_API_KEY` in `.env` (git-ignored).
3. `npm run dev`. The panel talks to `/janabi-protfolio/api/chat`, served by Vite from
   `handler.js`. Edits to `resume.md` apply to the next question.

**Put it live** (Cloudflare Workers free plan):

```bash
cd chat
npx wrangler login
npx wrangler secret put OPENROUTER_API_KEY
npx wrangler deploy
```

Copy the `https://….workers.dev` URL it prints into `CHAT_API_URL` in `site.config.js`, then
`npm run deploy`. While `CHAT_API_URL` is empty the built site has no chat button. The
worker only answers pages on `ALLOWED_ORIGINS` (in `wrangler.toml`); after editing
`resume.md`, run `npx wrangler deploy` again.

The worker always uses the one free model and caps each request (12 recent messages,
1,000 characters each, 1,200 answer tokens), so a leaked worker URL can't run up a bill.
OpenRouter rate-limits free models per key, though, so a busy day can hit the daily cap;
visitors then see "try again in a minute". Adding credits to the account raises the cap.

## SEO checklist after deploying

1. Add the site to [Google Search Console](https://search.google.com/search-console) and
   [Bing Webmaster Tools](https://www.bing.com/webmasters), then submit
   `https://janabi.github.io/janabi-protfolio/sitemap.xml`. On a project site, crawlers
   don't read this `robots.txt` (only the one at the domain root), so submitting the
   sitemap by hand is what gets it found.
2. Check the structured data with the
   [Rich Results Test](https://search.google.com/test/rich-results) and the link preview
   with the [LinkedIn Post Inspector](https://www.linkedin.com/post-inspector/).
3. Link the site from your GitHub profile, LinkedIn "Website" field and CV. Links from
   profiles that already rank for your name are the strongest signal you can add.
4. For a cleaner URL, rename the repo to `janabi.github.io` or point a custom domain at it,
   then change `SITE_URL` in `site.config.js`.
