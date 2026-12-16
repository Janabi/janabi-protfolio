import { describe, expect, test } from 'vitest';
import { render } from './entry-server.jsx';
import { headTags, jsonLd, SEO } from './seo.js';

const siteUrl = 'https://example.test/portfolio/';
const html = render();

describe('pre-rendered page', () => {
  test('has exactly one h1, and it names the person and the role', () => {
    const h1s = html.match(/<h1[\s>][\s\S]*?<\/h1>/g) ?? [];
    expect(h1s).toHaveLength(1);
    expect(h1s[0]).toContain('Abdulrahman Al-Janabi');
    expect(h1s[0]).toMatch(/software engineer/i);
  });

  test('renders every section as real HTML, not an empty root', () => {
    for (const id of ['hero', 'about', 'work', 'experience', 'skills', 'learning', 'contact']) {
      expect(html).toContain(`id="${id}"`);
    }
    expect(html).toContain('T-Vendor');
    expect(html).toContain('validator-utils-js');
    expect(html).toMatch(/<main id="main">/);
    expect(html).toMatch(/<footer/);
  });

  test('the nav has a collapsed menu button that controls the section links', () => {
    const button = html.match(/<button[^>]*class="nav__toggle"[^>]*>/)?.[0];
    expect(button).toBeTruthy();
    expect(button).toContain('aria-expanded="false"');
    expect(button).toContain('aria-controls="nav-links"');
    expect(button).toMatch(/aria-label="[^"]+"/);
    expect(html).toMatch(/<ul class="nav__links" id="nav-links">/);
  });

  test('every link has text or an accessible name', () => {
    const anchors = html.match(/<a\b[^>]*>[\s\S]*?<\/a>/g) ?? [];
    for (const a of anchors) {
      const text = a.replace(/<[^>]+>/g, '').trim();
      expect(text || /aria-label="[^"]+"/.test(a), a).toBeTruthy();
    }
  });
});

describe('search metadata', () => {
  const head = headTags({ siteUrl, buildDate: '2026-12-15' });

  test('title and description fit what search results show', () => {
    expect(SEO.title.length).toBeLessThanOrEqual(62);
    expect(SEO.description.length).toBeGreaterThanOrEqual(120);
    expect(SEO.description.length).toBeLessThanOrEqual(160);
  });

  test('has canonical, Open Graph and Twitter tags built from the site URL', () => {
    expect(head).toContain(`<link rel="canonical" href="${siteUrl}">`);
    expect(head).toContain(`<meta property="og:image" content="${siteUrl}og-image.png">`);
    expect(head).toContain('<meta name="twitter:card" content="summary_large_image">');
  });

  test('JSON-LD describes a Person on a ProfilePage', () => {
    const graph = jsonLd({ siteUrl, buildDate: '2026-12-15' })['@graph'];
    const person = graph.find((n) => n['@type'] === 'Person');
    const page = graph.find((n) => n['@type'] === 'ProfilePage');
    expect(person.name).toBe('Abdulrahman Al-Janabi');
    expect(person.sameAs).toEqual(expect.arrayContaining([expect.stringContaining('github.com'), expect.stringContaining('linkedin.com')]));
    expect(page.mainEntity['@id']).toBe(person['@id']);
    // the JSON-LD block must not be able to close its own <script> tag
    expect(head.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]).not.toContain('<');
  });
});
