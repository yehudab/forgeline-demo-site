// Small Markdown renderer used at build time (scripts/build.mjs).
// Supports headings (with optional `{#id}`), lists (one nesting level), fenced code, rules,
// paragraphs, inline code, bold, italics, links and bare URLs.
export const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Inline markdown: code, bold, italics, links, bare URLs.
const inline = (raw) => {
  const codes = [];
  let s = esc(raw).replace(/`([^`]+)`/g, (_, c) => `\u0000${codes.push(c) - 1}\u0000`);
  s = s
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+|\/[^)\s]*)\)/g, '<a href="$2">$1</a>')
    .replace(/(^|[\s(])(https?:\/\/[^\s<)]+)/g, '$1<a href="$2">$2</a>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*\w])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>');
  return s.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${codes[i]}</code>`);
};

// Heading ids: an explicit `{#id}` at the end of the heading wins;
// otherwise a slug of the heading text. Duplicates get -2, -3, ...
const slug = (t) => t.toLowerCase().replace(/<[^>]+>/g, '').replace(/&[a-z]+;/g, '')
  .replace(/[^a-z0-9\s-]/g, '').trim().replace(/[\s-]+/g, '-') || 'section';

// Block markdown: headings, lists, fenced code, rules, paragraphs.
export const render = (md) => {
  const out = [];
  const used = new Set();
  const uniqueId = (id) => { let u = id, n = 2; while (used.has(u)) u = `${id}-${n++}`; used.add(u); return u; };
  let list = null, para = [], fence = null;
  const flushPara = () => { if (para.length) { out.push(`<p>${inline(para.join(' '))}</p>`); para = []; } };
  // A list item is { text, sub }; `sub` is an optional one-level nested list.
  const listHtml = (l) => `<${l.tag}${l.start != null && l.start !== 1 ? ` start="${l.start}"` : ''}>${l.items.map((i) => `<li>${inline(i.text)}${i.sub ? listHtml(i.sub) : ''}</li>`).join('')}</${l.tag}>`;
  const flushList = () => { if (list) { out.push(listHtml(list)); list = null; } };

  for (const line of md.replace(/\r\n?/g, '\n').split('\n')) {
    if (fence) {
      if (/^```/.test(line)) { out.push(`<pre><code>${esc(fence.join('\n'))}</code></pre>`); fence = null; }
      else fence.push(line);
      continue;
    }
    if (/^```/.test(line)) { flushPara(); flushList(); fence = []; continue; }

    let m;
    if ((m = line.match(/^(#{1,6})\s+(.*)$/))) {
      flushPara(); flushList();
      const level = m[1].length;
      const explicit = m[2].match(/^(.*?)\s*\{#([A-Za-z][\w-]*)\}\s*$/);
      const text = explicit ? explicit[1] : m[2];
      const id = uniqueId(explicit ? explicit[2] : slug(text));
      out.push(`<h${level} id="${id}">${inline(text)}</h${level}>`);
    } else if (/^\s*(?:(?:-\s*){3,}|(?:\*\s*){3,}|(?:_\s*){3,})$/.test(line)) {
      flushPara(); flushList(); out.push('<hr>');
    } else if ((m = line.match(/^\s*([-*+]|\d+\.)\s+(.*)$/))) {
      flushPara();
      const tag = /\d/.test(m[1]) ? 'ol' : 'ul';
      const parent = list?.items[list.items.length - 1];
      if (/^\s{2,}/.test(line) && parent) {
        // Indented item under an open list: nest it in the previous item.
        if (!parent.sub || parent.sub.tag !== tag) parent.sub = { tag, items: [], start: tag === 'ol' ? parseInt(m[1], 10) : null };
        parent.sub.items.push({ text: m[2] });
      } else {
        if (!list || list.tag !== tag) { flushList(); list = { tag, items: [], start: tag === 'ol' ? parseInt(m[1], 10) : null }; }
        list.items.push({ text: m[2] });
      }
    } else if (/^\s+\S/.test(line) && list) {
      const last = list.items[list.items.length - 1];
      const target = last.sub ? last.sub.items[last.sub.items.length - 1] : last;
      target.text += ' ' + line.trim();
    } else if (!line.trim()) {
      flushPara(); flushList();
    } else {
      flushList(); para.push(line.trim());
    }
  }
  if (fence) out.push(`<pre><code>${esc(fence.join('\n'))}</code></pre>`);
  flushPara(); flushList();
  return out.join('\n');
};
