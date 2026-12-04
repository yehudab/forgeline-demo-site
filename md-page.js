(() => {
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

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

  // Block markdown: headings, lists, fenced code, rules, paragraphs.
  const render = (md) => {
    const out = [];
    let list = null, para = [], fence = null;
    const flushPara = () => { if (para.length) { out.push(`<p>${inline(para.join(' '))}</p>`); para = []; } };
    const flushList = () => { if (list) { out.push(`<${list.tag}>${list.items.map((i) => `<li>${inline(i)}</li>`).join('')}</${list.tag}>`); list = null; } };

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
        out.push(`<h${m[1].length}>${inline(m[2])}</h${m[1].length}>`);
      } else if (/^\s*(?:(?:-\s*){3,}|(?:\*\s*){3,}|(?:_\s*){3,})$/.test(line)) {
        flushPara(); flushList(); out.push('<hr>');
      } else if ((m = line.match(/^\s*([-*+]|\d+\.)\s+(.*)$/))) {
        flushPara();
        const tag = /\d/.test(m[1]) ? 'ol' : 'ul';
        if (!list || list.tag !== tag) { flushList(); list = { tag, items: [] }; }
        list.items.push(m[2]);
      } else if (/^\s+\S/.test(line) && list) {
        list.items[list.items.length - 1] += ' ' + line.trim();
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

  const el = document.getElementById('content');
  const src = el.dataset.src;
  fetch(src, { cache: 'no-cache' })
    .then((r) => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.text(); })
    .then((md) => {
      el.innerHTML = render(md);
      const h1 = el.querySelector('h1');
      if (h1) document.title = `${h1.textContent} — Forgeline demo`;
    })
    .catch((e) => { el.innerHTML = `<p class="error">Couldn't load ${esc(src)} (${esc(e.message)}).</p>`; });
})();
