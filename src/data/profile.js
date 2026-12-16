// Everything the page says lives here. The components render it and
// src/seo.js turns it into meta tags and JSON-LD, so the two never disagree.

export const person = {
  name: 'Abdulrahman Al-Janabi',
  givenName: 'Abdulrahman',
  familyName: 'Al-Janabi',
  alternateName: 'Abdulrahman Aljanabi',
  role: 'Senior Software Engineer',
  city: 'Calgary',
  region: 'AB',
  country: 'CA',
  email: 'aaljanabi1992@gmail.com',
  phone: '+1 (368) 355-4000',
  phoneHref: '+13683554000',
  github: 'https://github.com/Janabi',
  linkedin: 'https://www.linkedin.com/in/abdulrahman-al-janabi',
};

export const figures = [
  { value: '5', unit: '+', suffix: '\u00a0yrs', label: 'building full-stack platforms' },
  { value: '4,000', unit: '+', label: 'linguists and vendors matched by T-Vendor' },
  { value: '70', unit: '%', label: 'less time to ship new modules after introducing DDD' },
  { value: '<500', unit: ' ms', label: 'average API response after query and schema tuning' },
];

// `art` picks the animated illustration on the card (see ProjectArt).
export const projects = [
  {
    title: 'T-Vendor',
    kind: 'Tarjama · 2025–2026',
    art: 'match',
    description:
      'A vendor-management platform that matches linguists and service providers to projects by language, service type and expertise, with semantic search over vendor and content records.',
    result: '4,000+ vendors matched · selection under 1 minute per project',
    tags: ['ReactJS', 'FastAPI', 'Flask', 'PostgreSQL', 'ZeroMQ'],
  },
  {
    title: 'T-Portal',
    kind: 'Tarjama · 2021–2025',
    art: 'flow',
    description:
      'An enterprise language-services platform for translation, content and media work. I built core back-end services plus the real-time task management and notifications.',
    result: '40% less manual follow-up and coordination time',
    tags: ['NestJS', 'Django REST Framework', 'ReactJS', 'PostgreSQL', 'WebSockets', 'Redis'],
  },
  {
    title: 'Laptoptory',
    kind: 'Personal project',
    art: 'grid',
    description:
      'An inventory app that tracks which student or staff member has which laptop, from checkout to return, with status that updates live.',
    result: 'Live status updates over Socket.IO',
    tags: ['Node.js', 'Socket.IO', 'ReactJS', 'Redux', 'PostgreSQL', 'MongoDB'],
  },
  {
    title: 'Git Content App',
    kind: 'Personal project',
    art: 'tiles',
    description:
      'One search box over several photo, video and GIF APIs, with accounts, a full sign-in flow, saved favourites and a tuned relational schema.',
    result: 'Several media APIs behind one search',
    tags: ['Node.js', 'Mustache', 'PostgreSQL', 'HTML', 'CSS', 'JavaScript'],
  },
];

export const packages = [
  {
    name: 'validator-utils-js',
    description: 'Chainable validation for strings, numbers, dates and booleans, small enough to drop into any JavaScript project.',
    npm: 'https://www.npmjs.com/package/validator-utils-js',
    repo: 'https://github.com/Janabi/validator-utils-js',
  },
  {
    name: 'undetectable-ai',
    description: 'A Node.js client for the Undetectable AI detection API, for checking whether a piece of text was written by AI.',
    npm: 'https://www.npmjs.com/package/undetectable-ai',
    repo: 'https://github.com/Janabi/undetectable-ai',
  },
];

export const employer = { name: 'Tarjama', place: 'Amman, Jordan', start: '2021-04', end: '2026-11' };

export const roles = [
  {
    title: 'Senior Software Engineer',
    start: '2025-03',
    end: '2026-11',
    period: 'Mar 2025 – Nov 2026',
    months: 20,
    points: [
      'Delivered T-Vendor, matching 4,000+ linguists and service providers to projects by language, service type and expertise (ReactJS, FastAPI, Flask, PostgreSQL).',
      'Built semantic search over vendor and content records, which improved match relevance and cut manual vendor selection to under one minute per project.',
      'Connected distributed services over ZeroMQ so they reliably handle 20+ concurrent asynchronous jobs.',
      'Tuned PostgreSQL and MySQL queries, indexes and schemas, bringing average API response time under 500 ms.',
      'Mentored two junior developers, one of whom has since become a senior engineer. Reviewed code and took part in Agile ceremonies.',
    ],
  },
  {
    title: 'Software Engineer',
    start: '2021-04',
    end: '2025-03',
    period: 'Apr 2021 – Mar 2025',
    months: 47,
    points: [
      'Designed real-time task management and notifications with WebSockets and Redis, giving project managers live status and priority-based assignment and cutting coordination time by 40%.',
      'Built and maintained core back-end services for T-Portal with NestJS, Django REST Framework, ReactJS and PostgreSQL.',
      'Introduced Domain-Driven Design patterns across Node.js and Python services, cutting time to ship new modules by 70%.',
    ],
  },
];

export const skills = [
  ['Languages', ['TypeScript', 'JavaScript', 'Python', 'SQL']],
  ['Back end', ['NestJS', 'Node.js', 'Django REST Framework', 'FastAPI', 'Flask', 'REST APIs']],
  ['Front end', ['ReactJS', 'Redux', 'HTML', 'CSS']],
  ['Databases & caching', ['PostgreSQL', 'MySQL', 'MongoDB', 'Redis', 'Google Firebase']],
  ['Architecture & messaging', ['Domain-Driven Design', 'SOLID principles', 'System design', 'Microservices', 'WebSockets', 'Socket.IO', 'ZeroMQ', 'Semantic search']],
  ['AI & LLM tools', ['Prompt engineering', 'AI agents', 'Model Context Protocol', 'Dify', 'Cursor', 'Custom GPTs', 'Claude', 'NotebookLM']],
  ['Tools', ['Git', 'GitHub', 'Linux', 'macOS', 'Agile / Scrum']],
];

export const education = [
  {
    year: '2021',
    title: 'Certificate, Advanced Software Development in Full-Stack JavaScript',
    school: 'Luminus Technical University College (LTUC), Al Abdul Aziz Al Ghurair School of Advanced Computing (ASAC)',
    schoolShort: 'Luminus Technical University College',
    place: 'Amman, Jordan',
  },
  {
    year: '2020',
    title: 'Bachelor of Science, Chemical Engineering',
    school: 'University of Jordan',
    schoolShort: 'University of Jordan',
    place: 'Amman, Jordan',
  },
];

// [course · provider, label, ISO date]
export const courses = [
  ['Build AI Agents with Dify (No-Code AI Agents) · Udemy', 'Sep 2026', '2026-09'],
  ['TypeSafe Jev: Build Fast, Typed AI Decisions for Apps · Udemy', 'Sep 2026', '2026-09'],
  ['Master NotebookLM: AI Note-Taking · Udemy', 'Sep 2026', '2026-09'],
  ['Introduction to Claude Cowork · Anthropic', '2026', '2026'],
  ['Dify: Develop Chatbots and AI Workflows Without Code · Udemy', 'Jul 2026', '2026-07'],
  ['Build AI Agents with MCP in TypeScript/Python · Udemy', 'Jun 2026', '2026-06'],
  ['Custom GPTs: Create a Custom ChatGPT with Your Data · Udemy', 'May 2026', '2026-05'],
  ['SOLID Principles: Introducing Software Architecture & Design · Udemy', 'May 2026', '2026-05'],
  ['Cursor AI Beginner to Pro · Udemy', 'Mar 2026', '2026-03'],
  ['Succeed in the Age of AI · Udemy', 'Feb 2026', '2026-02'],
  ['Master the Coding Interview: System Design + Architecture · Zero To Mastery', 'Dec 2025', '2025-12'],
  ['Prompt Engineering Bootcamp · Zero To Mastery', 'Dec 2025', '2025-12'],
  ['TypeScript: The Complete Developer’s Guide · Udemy', '2022', '2022'],
  ['Data Visualization with Python · Codecademy', '2019', '2019'],
];
