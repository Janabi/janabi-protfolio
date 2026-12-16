import { readFile } from 'node:fs/promises';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { SITE_URL } from './site.config.js';
import { headTags, SEO } from './src/seo.js';
import { handleChat } from './chat/handler.js';

const buildDate = new Date().toISOString().slice(0, 10);
const base = new URL(SITE_URL).pathname;

// Puts the title, meta, Open Graph and JSON-LD into index.html at dev and build
// time, so crawlers read them without running any JavaScript.
const seoHead = {
  name: 'seo-head',
  transformIndexHtml(html) {
    return html
      .replace(/<title>[^<]*<\/title>/, `<title>${SEO.title}</title>`)
      .replace('<!--app-head-->', headTags({ siteUrl: SITE_URL, buildDate }));
  },
};

// Serves the chatbot at <base>api/chat during `npm run dev`, with the key from .env.
// Production uses the Cloudflare Worker in chat/worker.js instead; the key is never
// part of the browser bundle (it has no VITE_ prefix).
function chatApi({ apiKey, model }) {
  const resumeFile = new URL('./chat/resume.md', import.meta.url);
  return {
    name: 'chat-api',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use(`${base}api/chat`, async (req, res) => {
        const chunks = [];
        for await (const chunk of req) chunks.push(chunk);
        const abort = new AbortController();
        res.on('close', () => !res.writableFinished && abort.abort());
        const request = new Request(`http://localhost${req.originalUrl ?? req.url}`, {
          method: req.method,
          headers: { 'Content-Type': req.headers['content-type'] ?? 'application/json' },
          body: req.method === 'POST' ? Buffer.concat(chunks) : undefined,
          signal: abort.signal,
        });
        // Read on every request so edits to resume.md apply to the next question.
        const resume = await readFile(resumeFile, 'utf8');
        const response = await handleChat(request, { apiKey, model, resume, siteUrl: SITE_URL });
        res.writeHead(response.status, Object.fromEntries(response.headers));
        if (!response.body) return res.end();
        await pipeline(Readable.fromWeb(response.body), res).catch((err) => {
          if (!abort.signal.aborted) server.config.logger.error(`chat: stream failed: ${err.message}`);
        });
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  // '' loads every variable from .env, not only VITE_ ones; they stay on the server.
  const env = loadEnv(mode, process.cwd(), '');
  return {
    base,
    plugins: [react(), seoHead, chatApi({ apiKey: env.OPENROUTER_API_KEY, model: env.OPENROUTER_MODEL || undefined })],
    // three.js (~130 kB gzipped) is its own chunk, loaded with import() after the page is interactive.
    build: { outDir: 'build', emptyOutDir: true, chunkSizeWarningLimit: 600 },
  };
});
