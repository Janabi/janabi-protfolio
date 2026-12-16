// Renders public/og-image.png and the app icons from the HTML templates in
// scripts/og/, using a local headless Chrome. Run with `npm run og` after
// changing the name, title or brand colours.
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const chrome = [
  process.env.CHROME_PATH,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].find((p) => p && existsSync(p));
if (!chrome) throw new Error('No Chrome found. Set CHROME_PATH to a Chrome or Chromium binary.');

// Chrome won't open a window narrower than ~500px, so icons render at 512
// and are scaled down with macOS `sips`.
const shots = [
  ['og.html', 1200, 630, 'og-image.png'],
  ['icon.html', 512, 512, 'logo512.png'],
  ['icon.html?bleed', 512, 512, 'apple-touch-icon.png'],
];
const scaled = [
  ['logo512.png', 192, 'logo192.png'],
  ['logo512.png', 48, 'favicon-48.png'],
  ['apple-touch-icon.png', 180, 'apple-touch-icon.png'],
];

for (const [page, w, h, out] of shots) {
  execFileSync(chrome, [
    '--headless=new',
    '--disable-gpu',
    '--hide-scrollbars',
    '--force-device-scale-factor=1',
    '--default-background-color=00000000',
    '--virtual-time-budget=2000',
    `--window-size=${w},${h}`,
    `--screenshot=${root}public/${out}`,
    `file://${root}scripts/og/${page}`,
  ], { stdio: 'ignore' });
  console.log(`public/${out}  ${w}×${h}`);
}

const pub = `${root}public/`;
for (const [src, size, out] of scaled) {
  execFileSync('sips', ['-z', String(size), String(size), pub + src, '--out', pub + out], { stdio: 'ignore' });
  console.log(`public/${out}  ${size}×${size}`);
}
execFileSync('sips', ['-s', 'format', 'ico', pub + 'favicon-48.png', '--out', pub + 'favicon.ico'], { stdio: 'ignore' });
console.log('public/favicon.ico  48×48');
