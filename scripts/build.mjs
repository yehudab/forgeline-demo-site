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
  'index.html', 'styles.css', 'fonts.css', 'consent.js', 'script.js', 'booking.js', 'md-page.css',
  'robots.txt', 'sitemap.xml', 'timing.md', 'prompt.md', 'assets',
];

const PAGES = [
  { template: 'pages/timing.html', source: 'timing.md', output: 'timing.html' },
  { template: 'pages/prompt.html', source: 'prompt.md', output: 'prompt.html' },
];

// Legal pages: rendered from legal/*.md into the site's own layout
// (header, sticky footer, legal footer). vercel.json rewrites /privacy to
// /privacy.html and so on; the canonical URL is the short one.
const LEGAL = [
  { slug: 'privacy', title: 'Privacy policy — Forgeline Software', description: 'How Forgeline Software collects, uses and protects personal data on this site: bookings, analytics, cookies and server logs, legal bases, retention and your rights under GDPR and Israeli law.' },
  { slug: 'terms', title: 'Terms of use — Forgeline Software', description: 'Terms for using the Forgeline Software website and booking a demo call: acceptable use, intellectual property, bookings, disclaimers and governing law.' },
  { slug: 'accessibility', title: 'Accessibility statement — Forgeline Software', description: 'The accessibility standard this site targets (WCAG 2.2 AA, IS 5568), its conformance status, how it was tested, known limitations, and how to report a problem.' },
];

const escAttr = (v) => v.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });

for (const f of PUBLIC) await cp(join(root, f), join(out, f), { recursive: true });

for (const p of PAGES) {
  const tpl = await readFile(join(root, p.template), 'utf8');
  if (!tpl.includes('{{content}}')) throw new Error(`${p.template}: missing {{content}}`);
  const html = render(await readFile(join(root, p.source), 'utf8'));
  await writeFile(join(out, p.output), tpl.replace('{{content}}', () => html));
}

const legalTpl = await readFile(join(root, 'pages/legal.html'), 'utf8');
for (const p of LEGAL) {
  let html = render(await readFile(join(root, 'legal', `${p.slug}.md`), 'utf8'));
  // Wide tables scroll inside a keyboard-focusable region at narrow widths.
  // Each region is labelled by the heading above it (aria-labelledby), so the
  // names are unique and no heading text has to be parsed out of the HTML.
  let headingId = null;
  html = html.replace(/<h[1-3] id="([\w-]+)"[^>]*>|<table>/g, (m, id) => {
    if (id !== undefined) { headingId = id; return m; }
    if (!headingId) throw new Error(`${p.slug}: a table needs a heading above it`);
    return `<div class="table-wrap" role="region" aria-labelledby="${headingId}" tabindex="0"><table>`;
  }).replace(/<\/table>/g, '</table></div>');
  const page = legalTpl
    .replace(/\{\{title\}\}/g, () => escAttr(p.title))
    .replace(/\{\{description\}\}/g, () => escAttr(p.description))
    .replace(/\{\{path\}\}/g, `/${p.slug}`)
    .replace('{{content}}', () => html);
  await writeFile(join(out, `${p.slug}.html`), page);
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

console.log(`Built ${PUBLIC.length} public entries and ${PAGES.length + LEGAL.length} pre-rendered pages into dist/`);
