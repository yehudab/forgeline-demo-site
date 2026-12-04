// Build the static site into dist/.
// - Copies the public files (only these are served; db/, api/, scripts/ etc. stay private).
// - Pre-renders timing.md and prompt.md into timing.html and prompt.html, so the
//   pages ship full HTML content to crawlers with no client-side rendering.
import { createHash } from 'node:crypto';
import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { render } from './markdown.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'dist');

const PUBLIC = [
  'index.html', 'styles.css', 'script.js', 'booking.js', 'md-page.css',
  'robots.txt', 'sitemap.xml', 'timing.md', 'prompt.md', 'assets',
];

const PAGES = [
  { template: 'pages/timing.html', source: 'timing.md', output: 'timing.html' },
  { template: 'pages/prompt.html', source: 'prompt.md', output: 'prompt.html' },
];

await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });

for (const f of PUBLIC) await cp(join(root, f), join(out, f), { recursive: true });

for (const p of PAGES) {
  const tpl = await readFile(join(root, p.template), 'utf8');
  if (!tpl.includes('{{content}}')) throw new Error(`${p.template}: missing {{content}}`);
  const html = render(await readFile(join(root, p.source), 'utf8'));
  await writeFile(join(out, p.output), tpl.replace('{{content}}', () => html));
}

// CSP guard: every inline <script> in the output must be allowed by its hash in
// vercel.json, and no inline styles may appear (the CSP doesn't allow them).
// Editing an inline script without updating the CSP fails the build instead
// of silently breaking GA on the live site.
const csp = JSON.parse(await readFile(join(root, 'vercel.json'), 'utf8')).headers
  .flatMap((h) => h.headers).find((h) => h.key === 'Content-Security-Policy').value;
for (const f of (await readdir(out)).filter((n) => n.endsWith('.html'))) {
  const html = await readFile(join(out, f), 'utf8');
  for (const [, code] of html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)) {
    const hash = `'sha256-${createHash('sha256').update(code).digest('base64')}'`;
    if (!csp.includes(hash)) throw new Error(`${f}: inline script not allowed by the CSP in vercel.json; add ${hash} to script-src`);
  }
  if (/<style[\s>]|\sstyle=/i.test(html)) throw new Error(`${f}: inline styles are blocked by the CSP; move them to a stylesheet`);
}

console.log(`Built ${PUBLIC.length} public entries and ${PAGES.length} pre-rendered pages into dist/`);
