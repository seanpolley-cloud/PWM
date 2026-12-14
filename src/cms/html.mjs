// HTML helpers for the content system: escaping, an allow-list sanitizer, text overrides and the
// click-to-edit annotation used by the admin panel's visual editor.

export const escHtml = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export const escAttr = (s) => String(s ?? '').replace(/&(?!#?\w+;)/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
const DROP_WITH_CONTENT = new Set(['script', 'style', 'iframe', 'object', 'embed', 'noscript', 'template', 'svg', 'math', 'form', 'textarea', 'select', 'button', 'head', 'title']);
const INLINE = { a: ['href', 'target', 'rel'], em: [], strong: [], b: [], i: [], u: [], br: [], sup: [], sub: [], s: [] };
const RICH = {
  ...INLINE, p: [], h2: [], h3: [], h4: [], ul: [], ol: [], li: [], blockquote: [], hr: [],
  figure: [], figcaption: [], img: ['src', 'alt', 'width', 'height', 'loading'],
  // Videos uploaded in the admin panel (/media/...). Player attributes are fixed below.
  video: ['src', 'poster', 'width', 'height'],
  table: [], thead: [], tbody: [], tr: [], th: [], td: [],
};
const URL_ATTRS = new Set(['href', 'src']);

export function safeUrl(u) {
  const v = String(u || '').trim();
  if (/^(https?:|mailto:|tel:)/i.test(v)) return v;
  if (/^\/(?!\/)/.test(v) || v.startsWith('#')) return v;
  return '';
}

function parseAttrs(s) {
  const out = {};
  const re = /([a-zA-Z_:][-a-zA-Z0-9_:.]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  let m;
  while ((m = re.exec(s))) out[m[1].toLowerCase()] = m[2] ?? m[3] ?? m[4] ?? '';
  return out;
}

const decodeEntities = (s) => s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

/* Keep only allowed tags and attributes. mode: 'inline' for one line of text, 'rich' for an article body. */
export function sanitize(html, mode = 'inline') {
  const allow = mode === 'rich' ? RICH : INLINE;
  const src = String(html || '').replace(/<!--[\s\S]*?-->/g, '');
  const re = /<\/?([a-zA-Z][a-zA-Z0-9-]*)\b([^>]*)>/g;
  let out = '', last = 0, m, skip = null;
  while ((m = re.exec(src))) {
    const text = src.slice(last, m.index);
    last = re.lastIndex;
    if (!skip) out += text.replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const tag = m[1].toLowerCase(), closing = m[0][1] === '/';
    if (skip) { if (closing && tag === skip) skip = null; continue; }
    if (DROP_WITH_CONTENT.has(tag)) { if (!closing && !VOID.has(tag) && !/\/>$/.test(m[0])) skip = tag; continue; }
    if (!(tag in allow)) {
      if (mode === 'inline' && !closing && (tag === 'div' || tag === 'p') && out.trim()) out += '<br>';
      continue;
    }
    if (closing) { if (!VOID.has(tag)) out += `</${tag}>`; continue; }
    const attrs = parseAttrs(m[2]);
    let a = '';
    for (const name of allow[tag]) {
      if (!(name in attrs)) continue;
      let v = decodeEntities(attrs[name]);
      if (URL_ATTRS.has(name)) { v = safeUrl(v); if (!v) continue; }
      if (name === 'target') { if (v !== '_blank') continue; }
      if (name === 'rel') v = 'noopener';
      if ((name === 'width' || name === 'height') && !/^\d{1,5}$/.test(v)) continue;
      if (name === 'loading' && v !== 'lazy') continue;
      a += ` ${name}="${escAttr(v)}"`;
    }
    if (tag === 'a' && /target="_blank"/.test(a) && !/rel=/.test(a)) a += ' rel="noopener"';
    if (tag === 'video') {
      // Only the site's own uploads play, always with controls and without autoplay.
      if (!/ src="\/media\/[^"]+"/.test(a)) { skip = 'video'; continue; }
      a = a.replace(/ poster="(?!\/media\/)[^"]*"/, '') + ' controls preload="metadata" playsinline';
    }
    out += `<${tag}${a}>`;
  }
  if (!skip) out += src.slice(last).replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return out.replace(/(<br>\s*)+$/, '').trim();
}

/* Plain text of some HTML, for excerpts and reading time. */
export const textOf = (html) => decodeEntities(String(html || '').replace(/<[^>]+>/g, ' ')).replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();

/* Apply text overrides to the <body> of a rendered page. Each override swaps one exact HTML fragment for another. */
export function applyOverrides(html, overrides) {
  if (!overrides || !overrides.length) return html;
  const i = html.indexOf('<body');
  if (i < 0) return html;
  let head = html.slice(0, i), body = html.slice(i);
  // Match an element's whole contents (">original</"), never a fragment of longer text or of an attribute.
  for (const o of overrides) if (o.original) body = body.split(`>${o.original}</`).join(`>${o.replacement}</`);
  return head + body;
}

/* Mark every editable leaf element with data-ek="n" and return the exact source of each one's contents.
   Leaf means: an editable element with no editable element inside it. Text in the header, menu, footer and
   announcement bar is "global": a change there applies to every page. */
const EDIT_TAGS = new Set(['h1', 'h2', 'h3', 'h4', 'h5', 'p', 'li', 'dt', 'dd', 'blockquote', 'figcaption']);
export function annotate(html) {
  const re = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][a-zA-Z0-9-]*)\b((?:"[^"]*"|'[^']*'|[^'">])*)>/g;
  const stack = [];
  const found = [];
  let m;
  while ((m = re.exec(html))) {
    if (m[0].startsWith('<!--')) continue;
    const closing = m[1] === '/', tag = m[2].toLowerCase(), rawAttrs = m[3] || '';
    if (!closing && (tag === 'script' || tag === 'style')) {
      const end = html.indexOf(`</${tag}`, re.lastIndex);
      re.lastIndex = end < 0 ? html.length : end;
      continue;
    }
    if (!closing) {
      if (VOID.has(tag) || /\/\s*$/.test(rawAttrs)) continue;
      const parent = stack[stack.length - 1];
      const attrs = parseAttrs(rawAttrs);
      const cls = ` ${attrs.class || ''} `;
      const blocked = (parent && parent.blocked) || tag === 'form' || tag === 'svg' || tag === 'button' || tag === 'select' || tag === 'textarea' || 'data-noedit' in attrs;
      const global = (parent && parent.global) || tag === 'header' || tag === 'footer' || attrs.id === 'menu' || cls.includes(' banner ');
      const cand = !blocked && (EDIT_TAGS.has(tag)
        || (tag === 'a' && (/ (btn|textlink) /.test(cls) || (parent && parent.tag === 'nav')))
        || (tag === 'b' && parent && parent.tag === 'a')
        || (tag === 'span' && parent && (parent.tag === 'summary' || (parent.tag === 'a' && cls.trim() === ''))));
      stack.push({ tag, start: m.index, open: re.lastIndex, cand, has: false, blocked, global });
      continue;
    }
    let k = stack.length - 1;
    while (k >= 0 && stack[k].tag !== tag) k--;
    if (k < 0) continue;
    while (stack.length - 1 > k) { const e = stack.pop(); if ((e.cand || e.has) && stack.length) stack[stack.length - 1].has = true; }
    const e = stack.pop();
    if (e.cand && !e.has) {
      const inner = html.slice(e.open, m.index);
      if (inner.trim() && !/<(script|style|div|section|ul|ol|table)\b/i.test(inner)) found.push({ pos: e.open - 1, inner, global: e.global });
    }
    if ((e.cand || e.has) && stack.length) stack[stack.length - 1].has = true;
  }
  found.sort((a, b) => a.pos - b.pos);
  const originals = found.map((f) => f.inner);
  const globals = found.map((f, i) => (f.global ? i : -1)).filter((i) => i >= 0);
  let out = html;
  for (let i = found.length - 1; i >= 0; i--) {
    const p = found[i].pos;
    const insertAt = out[p - 1] === '/' ? p - 1 : p;
    out = out.slice(0, insertAt) + ` data-ek="${i}"` + out.slice(insertAt);
  }
  return { html: out, originals, globals };
}
