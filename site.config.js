// The public address of the site. Every canonical link, Open Graph URL,
// sitemap entry and JSON-LD id is built from this one value, and Vite's
// `base` path is taken from it. Change it here if the site moves
// (for example to https://janabi.github.io/ or a custom domain).
export const SITE_URL = 'https://janabi.github.io/janabi-protfolio/';

// Where the built site sends chatbot questions: the URL `npx wrangler deploy` prints for
// chat/worker.js, e.g. 'https://portfolio-chat.<you>.workers.dev'. While it is empty
// the built site has no chat button. `npm run dev` always uses its own local endpoint.
export const CHAT_API_URL = 'https://portfolio-chat.aaljanabi1992.workers.dev';
