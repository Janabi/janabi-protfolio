// Runs after `vite build`: renders the React app to static HTML, so the
// shipped index.html already holds every heading, paragraph and link.
// Also writes sitemap.xml and robots.txt from SITE_URL.
import { readFile, writeFile, readdir, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { SITE_URL } from '../site.config.js';

const root = fileURLToPath(new URL('..', import.meta.url));
const out = `${root}build/`;
const ssr = `${root}build-ssr/`;
const today = new Date().toISOString().slice(0, 10);

const { render } = await import(`${ssr}entry-server.js`);
let html = await readFile(`${out}index.html`, 'utf8');
if (!html.includes('<!--app-html-->')) throw new Error('index.html has no <!--app-html--> placeholder');

// Preload the two faces the first screen paints with, so the headline
// doesn't swap fonts after it appears.
const assets = await readdir(`${out}assets`);
const base = new URL(SITE_URL).pathname;
const preload = [/^space-grotesk-latin-500-normal.*\.woff2$/, /^inter-latin-400-normal.*\.woff2$/]
  .map((re) => assets.find((f) => re.test(f)))
  .filter(Boolean)
  .map((f) => `<link rel="preload" href="${base}assets/${f}" as="font" type="font/woff2" crossorigin>`)
  .join('\n    ');

html = html.replace('<!--app-html-->', render()).replace('</title>', `</title>\n    ${preload}`);
await writeFile(`${out}index.html`, html);

await writeFile(
  `${out}sitemap.xml`,
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${SITE_URL}</loc>
    <lastmod>${today}</lastmod>
  </url>
</urlset>
`,
);
await writeFile(`${out}robots.txt`, `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}sitemap.xml\n`);

await rm(ssr, { recursive: true, force: true });
console.log(`Pre-rendered ${out}index.html (${(html.length / 1024).toFixed(1)} KB) and wrote sitemap.xml, robots.txt`);
