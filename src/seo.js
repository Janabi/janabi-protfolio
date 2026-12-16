// Search and social metadata, built from the same data the page renders.
// vite.config.js injects headTags() into index.html, so crawlers and link
// previews (Google, Bing, LinkedIn, Slack, X) read it without JavaScript.
import { person, skills, education } from './data/profile.js';

export const SEO = {
  // ~60 characters: the length Google shows before truncating.
  title: 'Abdulrahman Al-Janabi · Senior Full-Stack Engineer · Calgary',
  // ~155 characters: the length Google shows in a result snippet.
  description:
    'Senior full-stack software engineer in Calgary, AB. 5+ years building production platforms with TypeScript, React, NestJS, Python, FastAPI and PostgreSQL.',
  ogImage: { path: 'og-image.png', width: 1200, height: 630, alt: 'Abdulrahman Al-Janabi, senior full-stack software engineer in Calgary, AB' },
};

const attr = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

export function jsonLd({ siteUrl, buildDate }) {
  const id = (frag) => `${siteUrl}#${frag}`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        '@id': id('person'),
        name: person.name,
        givenName: person.givenName,
        familyName: person.familyName,
        alternateName: person.alternateName,
        jobTitle: person.role,
        description: SEO.description,
        url: siteUrl,
        email: `mailto:${person.email}`,
        telephone: person.phoneHref,
        address: {
          '@type': 'PostalAddress',
          addressLocality: person.city,
          addressRegion: person.region,
          addressCountry: person.country,
        },
        sameAs: [person.github, person.linkedin],
        alumniOf: education.map((e) => ({ '@type': 'EducationalOrganization', name: e.schoolShort })),
        knowsAbout: skills.flatMap(([, list]) => list),
        hasOccupation: {
          '@type': 'Occupation',
          name: 'Full-stack software engineer',
          occupationLocation: { '@type': 'City', name: `${person.city}, ${person.region}` },
          skills: skills.slice(0, 4).flatMap(([, list]) => list).join(', '),
        },
      },
      {
        '@type': 'WebSite',
        '@id': id('website'),
        url: siteUrl,
        name: person.name,
        inLanguage: 'en',
        publisher: { '@id': id('person') },
      },
      {
        '@type': 'ProfilePage',
        '@id': id('profile'),
        url: siteUrl,
        name: SEO.title,
        description: SEO.description,
        inLanguage: 'en',
        isPartOf: { '@id': id('website') },
        mainEntity: { '@id': id('person') },
        about: { '@id': id('person') },
        dateModified: buildDate,
        primaryImageOfPage: { '@type': 'ImageObject', url: siteUrl + SEO.ogImage.path, width: SEO.ogImage.width, height: SEO.ogImage.height },
      },
    ],
  };
}

export function headTags({ siteUrl, buildDate }) {
  const img = siteUrl + SEO.ogImage.path;
  const ld = JSON.stringify(jsonLd({ siteUrl, buildDate })).replace(/</g, '\\u003c');
  return [
    `<meta name="description" content="${attr(SEO.description)}">`,
    `<meta name="author" content="${attr(person.name)}">`,
    `<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">`,
    `<link rel="canonical" href="${siteUrl}">`,
    `<meta name="color-scheme" content="light dark">`,
    `<meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)">`,
    `<meta name="theme-color" content="#07130d" media="(prefers-color-scheme: dark)">`,
    `<meta property="og:type" content="profile">`,
    `<meta property="og:site_name" content="${attr(person.name)}">`,
    `<meta property="og:locale" content="en_CA">`,
    `<meta property="og:url" content="${siteUrl}">`,
    `<meta property="og:title" content="${attr(SEO.title)}">`,
    `<meta property="og:description" content="${attr(SEO.description)}">`,
    `<meta property="og:image" content="${img}">`,
    `<meta property="og:image:type" content="image/png">`,
    `<meta property="og:image:width" content="${SEO.ogImage.width}">`,
    `<meta property="og:image:height" content="${SEO.ogImage.height}">`,
    `<meta property="og:image:alt" content="${attr(SEO.ogImage.alt)}">`,
    `<meta property="profile:first_name" content="${attr(person.givenName)}">`,
    `<meta property="profile:last_name" content="${attr(person.familyName)}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${attr(SEO.title)}">`,
    `<meta name="twitter:description" content="${attr(SEO.description)}">`,
    `<meta name="twitter:image" content="${img}">`,
    `<meta name="twitter:image:alt" content="${attr(SEO.ogImage.alt)}">`,
    `<link rel="icon" href="${siteUrl}favicon.ico" sizes="48x48">`,
    `<link rel="icon" href="${siteUrl}favicon.svg" type="image/svg+xml">`,
    `<link rel="apple-touch-icon" href="${siteUrl}apple-touch-icon.png">`,
    `<link rel="manifest" href="${siteUrl}manifest.json">`,
    `<script type="application/ld+json">${ld}</script>`,
  ].join('\n    ');
}
