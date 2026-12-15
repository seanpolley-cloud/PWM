// Renders the public website from the page modules plus whatever has been changed in the admin panel.
import { SITE, applySettings } from '../site.mjs';
import { CONTENT } from '../blog.mjs';
import { PAGES } from '../pages/index.mjs';
import { one as postPage } from '../pages/blog-posts.mjs';
import { render } from '../layout.mjs';
import { applyOverrides, annotate, escHtml } from './html.mjs';
import { insertPageVideos } from './video.mjs';
import { loadState, fallbackState, log, toPost, LIST_COLS } from './db.mjs';

const HTML_HEADERS = {
  'content-type': 'text/html; charset=utf-8',
  'cache-control': 'public, max-age=0, must-revalidate',
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'x-frame-options': 'SAMEORIGIN',
  'permissions-policy': 'camera=(), microphone=(), geolocation=()',
};

/* Which page a path asks for. */
export function resolve(pathname) {
  const slug = pathname.replace(/^\/+|\/+$/g, '');
  if (slug.startsWith('blog/f/')) return { kind: 'post', postSlug: slug.slice(7), pageKey: '/' + slug };
  if (slug in PAGES && slug !== '404') return { kind: 'page', slug, pageKey: '/' + slug };
  return { kind: 'missing', slug, pageKey: '/' + slug };
}

/* opts.preview: the admin panel's preview (drafts visible). opts.edit: add click-to-edit markers. */
export async function renderSite(request, env, ctx, opts = {}) {
  const url = new URL(request.url);
  let path = url.pathname;
  if (path.length > 1 && path.endsWith('/') && !opts.preview) return Response.redirect(new URL(path.replace(/\/+$/, '') + url.search, url), 301);
  if (opts.preview) path = path.replace(/^\/preview/, '') || '/';
  if (path === '/robots.txt') return robots();
  if (path === '/sitemap.xml') return sitemap(env);
  if (path === '/feed.xml' || path === '/blog/feed.xml') return feed(env);

  const r = resolve(path);
  const needPosts = r.kind === 'post' || r.slug === 'blog';
  let state;
  try {
    state = await loadState(env, { path, pageKey: r.pageKey, needPosts, postSlug: r.postSlug, drafts: !!opts.preview });
  } catch (e) {
    console.error('content database unavailable, using built-in content', e);
    state = fallbackState({ postSlug: r.postSlug });
  }

  if (state.redirect && !opts.preview) {
    if (ctx && !state.fallback) ctx.waitUntil(env.DB.prepare('UPDATE redirects SET hits = hits + 1 WHERE source = ?1 OR source = ?2').bind(path, decodeURIComponentSafe(path)).run().catch(() => {}));
    return Response.redirect(new URL(state.redirect.target, url), state.redirect.code === 302 ? 302 : 301);
  }

  applySettings(state.settings);
  CONTENT.posts = state.posts;

  let page, status = 200;
  if (r.kind === 'post' && state.post) {
    page = postPage(state.post);
    if (state.post.seoTitle) page.title = state.post.seoTitle;
    if (state.post.seoDescription) page.description = state.post.seoDescription;
    if (state.post.status !== 'published') page.noindex = true;
  } else if (r.kind === 'page') {
    page = PAGES[r.slug]();
    if (state.meta && state.meta.title) page.title = state.meta.title;
    if (state.meta && state.meta.description) page.description = state.meta.description;
  } else {
    page = PAGES['404']();
    status = 404;
  }

  let html = applyOverrides(render(page), state.overrides);
  // Visits in the admin panel's preview are not counted by Realific.
  if (opts.preview) html = html.replace(/<!--realific-->[\s\S]*?<!--\/realific-->\n?/, '');
  if (opts.edit) html = withEditor(html, r.pageKey, opts.version || '1');
  else if (opts.preview) html = html.replace('</body>', '<div class="pwm-preview-tag">Preview</div><style>.pwm-preview-tag{position:fixed;left:12px;bottom:12px;z-index:99;background:#b39a63;color:#171717;font:600 11px/1 sans-serif;letter-spacing:.16em;text-transform:uppercase;padding:8px 12px}</style></body>');
  // Videos added in the page editor go in after the text is marked, so their heading and caption are edited in the side panel.
  if (r.kind === 'page' && state.settings.page_videos) html = insertPageVideos(html, state.settings.page_videos[r.pageKey]);

  const headers = { ...HTML_HEADERS };
  if (opts.preview) { headers['cache-control'] = 'no-store'; headers['x-robots-tag'] = 'noindex, nofollow'; }
  return new Response(html, { status, headers });
}

/* The visual editor: mark editable text and load the editor script. */
function withEditor(html, pageKey, v) {
  const { html: marked, originals, globals } = annotate(html);
  const data = JSON.stringify({ page: pageKey, originals, globals }).replace(/</g, '\\u003c');
  return marked.replace('</body>', `<script type="application/json" id="pwm-edit-data">${data}</script>\n<link rel="stylesheet" href="/_/editor.css?v=${v}">\n<script src="/_/editor.js?v=${v}"></script>\n</body>`);
}

function decodeURIComponentSafe(s) { try { return decodeURIComponent(s); } catch { return s; } }

function robots() {
  return new Response(`User-agent: *\nAllow: /\n\nSitemap: ${SITE.origin || 'https://polleywealth.com'}/sitemap.xml\n`, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
}

async function sitemap(env) {
  let posts;
  try {
    posts = (await env.DB.prepare(`SELECT ${LIST_COLS} FROM posts WHERE status = 'published' ORDER BY date DESC, slug`).all()).results.map(toPost);
  } catch { posts = fallbackState({}).posts; }
  applySettings({});
  CONTENT.posts = posts;
  const origin = SITE.origin;
  const urls = [];
  for (const [slug, make] of Object.entries(PAGES)) {
    if (slug === '404') continue;
    if (make().noindex) continue;
    urls.push(`  <url><loc>${origin}/${slug}</loc></url>`);
  }
  for (const p of posts) urls.push(`  <url><loc>${origin}/blog/f/${escHtml(p.slug)}</loc><lastmod>${p.date}</lastmod></url>`);
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`, {
    headers: { 'content-type': 'application/xml; charset=utf-8', 'cache-control': 'public, max-age=3600' },
  });
}

/* RSS feed of the latest articles. Social posting tools (Buffer, Zapier, Make, dlvr.it) can watch it and post each new article. */
async function feed(env) {
  let posts;
  try {
    posts = (await env.DB.prepare(`SELECT ${LIST_COLS} FROM posts WHERE status = 'published' ORDER BY date DESC, updated_at DESC LIMIT 20`).all()).results.map(toPost);
  } catch { posts = fallbackState({}).posts.slice(0, 20); }
  applySettings({});
  const origin = SITE.origin;
  const x = (s) => escHtml(String(s ?? '')).replace(/"/g, '&quot;');
  const rfc = (d) => new Date(`${d}T12:00:00Z`).toUTCString();
  const items = posts.map((p) => {
    const link = `${origin}/blog/f/${encodeURI(p.slug)}`;
    const img = p.image && p.image.src ? (p.image.src.startsWith('/') ? origin + p.image.src : p.image.src) : '';
    const type = /\.png$/i.test(img) ? 'image/png' : /\.webp$/i.test(img) ? 'image/webp' : /\.gif$/i.test(img) ? 'image/gif' : 'image/jpeg';
    return `    <item>
      <title>${x(p.title)}</title>
      <link>${x(link)}</link>
      <guid isPermaLink="true">${x(link)}</guid>
      <pubDate>${rfc(p.date)}</pubDate>
      <description>${x(p.excerpt)}</description>
${p.categories.map((c) => `      <category>${x(c)}</category>\n`).join('')}${img ? `      <enclosure url="${x(img)}" type="${type}" length="0"/>\n      <media:content url="${x(img)}" medium="image" type="${type}"${p.image.w ? ` width="${p.image.w}" height="${p.image.h}"` : ''}/>\n` : ''}    </item>`;
  });
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:media="http://search.yahoo.com/mrss/">
  <channel>
    <title>Inside Wealth | ${x(SITE.name)}</title>
    <link>${origin}/blog</link>
    <atom:link href="${origin}/feed.xml" rel="self" type="application/rss+xml"/>
    <description>Articles on wealth, retirement, estate and tax planning from ${x(SITE.name)}.</description>
    <language>en-us</language>
${posts[0] ? `    <lastBuildDate>${rfc(posts[0].date)}</lastBuildDate>\n` : ''}${items.join('\n')}
  </channel>
</rss>
`;
  return new Response(body, { headers: { 'content-type': 'application/rss+xml; charset=utf-8', 'cache-control': 'public, max-age=300' } });
}

export { log };
