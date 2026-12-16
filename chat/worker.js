// Cloudflare Worker that serves the chatbot in production (GitHub Pages can only serve
// static files, so the OpenRouter key has to live somewhere else). Deploy from this
// folder with `npx wrangler deploy`; see the README's "Chatbot" section.
import resume from './resume.md';
import { handleChat } from './handler.js';

function corsHeaders(request, env) {
  const origin = request.headers.get('Origin');
  const allowed = (env.ALLOWED_ORIGINS ?? '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);
  if (!origin || !allowed.includes(origin)) return null;
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
}

export default {
  async fetch(request, env) {
    // Only pages on the allowed origins may use the bot from a browser.
    const cors = corsHeaders(request, env);
    if (!cors) return new Response('Forbidden', { status: 403, headers: { Vary: 'Origin' } });
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });

    const response = await handleChat(request, {
      apiKey: env.OPENROUTER_API_KEY,
      model: env.OPENROUTER_MODEL || undefined,
      siteUrl: env.SITE_URL,
      resume,
    });
    const headers = new Headers(response.headers);
    for (const [name, value] of Object.entries(cors)) headers.set(name, value);
    return new Response(response.body, { status: response.status, headers });
  },
};
