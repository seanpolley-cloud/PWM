// admin.polleywealth.com: the admin panel's pages, its JSON API and the live preview used by the visual editor.
import APP_HTML from '../admin-ui/index.html';
import APP_JS from '../admin-ui/app.js';
import APP_CSS from '../admin-ui/app.css';
import EDITOR_JS from '../admin-ui/editor.js';
import EDITOR_CSS from '../admin-ui/editor.css';
import { DEFAULTS, applySettings, SITE } from '../site.mjs';
import { PAGES } from '../pages/index.mjs';
import { TOPICS, CONTENT } from '../blog.mjs';
import { renderSite } from './render.mjs';
import { alertEmail } from './forms.mjs';
import { videoApi, deleteVideoParts, MAX_VIDEO, cleanPageVideos } from './video.mjs';
import { getSettings, setSetting, log, toPost, LIST_COLS } from './db.mjs';
import { sanitize, safeUrl, textOf } from './html.mjs';
import { hasSession, login, logoutCookie, changePassword, signOutEverywhere, forgotPassword, resetPassword, recoveryEmail, USERNAME } from './auth.mjs';

// A short fingerprint of the panel's files, so browsers fetch new versions after each deploy.
const fp = (t) => { let h = 5381; for (let i = 0; i < t.length; i++) h = ((h << 5) + h + t.charCodeAt(i)) | 0; return (h >>> 0).toString(36); };
const VERSION = fp(APP_JS + APP_CSS + EDITOR_JS + EDITOR_CSS);
const PAGE = APP_HTML.replace('/_/app.css', `/_/app.css?v=${VERSION}`).replace('/_/app.js', `/_/app.js?v=${VERSION}`);

const SECURITY = {
  'x-robots-tag': 'noindex, nofollow',
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'no-referrer',
  'cache-control': 'no-store',
};
const CSP = "default-src 'self'; img-src 'self' data: blob: https:; media-src 'self' blob:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; script-src 'self'; connect-src 'self'; frame-src 'self'; frame-ancestors 'self'; base-uri 'none'; form-action 'self'; object-src 'none'";

const json = (body, status = 200, extra = {}) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', ...SECURITY, ...extra } });
const text = (body, type) => new Response(body, { headers: { 'content-type': type, ...SECURITY, 'content-security-policy': CSP, 'x-frame-options': 'DENY' } });
const asset = (body, type) => new Response(body, { headers: { 'content-type': type, 'cache-control': 'public, max-age=31536000, immutable', 'x-content-type-options': 'nosniff' } });

export async function handleAdmin(request, env, ctx) {
  const url = new URL(request.url);
  const p = url.pathname;

  if (p === '/' || p === '/index.html') return text(PAGE, 'text/html; charset=utf-8');
  if (p === '/_/app.js') return asset(APP_JS, 'text/javascript; charset=utf-8');
  if (p === '/_/app.css') return asset(APP_CSS, 'text/css; charset=utf-8');
  if (p === '/_/editor.js') return asset(EDITOR_JS, 'text/javascript; charset=utf-8');
  if (p === '/_/editor.css') return asset(EDITOR_CSS, 'text/css; charset=utf-8');
  if (p === '/robots.txt') return new Response('User-agent: *\nDisallow: /\n', { headers: { 'content-type': 'text/plain' } });

  if (p === '/api/login' && request.method === 'POST') {
    if (!sameOrigin(request, env)) return json({ error: 'Forbidden' }, 403);
    const r = await login(request, env);
    return json(r.body, r.status, r.cookie ? { 'set-cookie': r.cookie } : {});
  }
  if ((p === '/api/forgot' || p === '/api/reset') && request.method === 'POST') {
    if (!sameOrigin(request, env)) return json({ error: 'Forbidden' }, 403);
    const r = await (p === '/api/forgot' ? forgotPassword : resetPassword)(request, env);
    return json(r.body, r.status, r.cookie ? { 'set-cookie': r.cookie } : {});
  }
  if (p === '/api/logout' && request.method === 'POST') return json({ ok: true }, 200, { 'set-cookie': logoutCookie() });

  const settings = await getSettings(env);
  const authed = await hasSession(request, env, settings);
  if (p === '/api/session') return json({ signedIn: authed, mustChange: authed && !!settings.must_change });

  if (p.startsWith('/preview')) {
    if (!authed) return new Response('Sign in to preview.', { status: 401, headers: SECURITY });
    const res = await renderSite(request, env, ctx, { preview: true, edit: url.searchParams.has('edit'), version: VERSION });
    const h = new Headers(res.headers);
    h.set('content-security-policy', "default-src 'self'; img-src 'self' data: https:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; script-src 'self' 'unsafe-inline' https://www.googletagmanager.com; connect-src 'self' https://*.google-analytics.com; frame-src https://player.vimeo.com https://www.youtube.com https://www.youtube-nocookie.com; frame-ancestors 'self'");
    return new Response(res.body, { status: res.status, headers: h });
  }

  if (!p.startsWith('/api/admin/')) {
    // Stylesheets, scripts and images that the preview pages load.
    if (request.method === 'GET' && !p.startsWith('/api/')) {
      const r = await env.ASSETS.fetch(request);
      if (r.status !== 404) return r;
    }
    return new Response('Not found', { status: 404, headers: SECURITY });
  }
  if (!authed) return json({ error: 'Your session has ended. Sign in again.' }, 401);
  if (request.method !== 'GET' && (request.headers.get('x-pwm') !== '1' || !sameOrigin(request, env))) return json({ error: 'Forbidden' }, 403);
  // A password someone else set works only to choose a new one.
  if (settings.must_change && p !== '/api/admin/password') return json({ error: 'Choose your own password first.', mustChange: true }, 403);

  try {
    return await api(request, env, settings, p.slice('/api/admin/'.length).split('/').map(decodeURIComponent), url);
  } catch (e) {
    console.error(e);
    return json({ error: e.expose ? e.message : 'Something went wrong. Nothing was saved.' }, e.status || 500);
  }
}

function sameOrigin(request, env) {
  const o = request.headers.get('origin');
  if (!o) return true;
  // DEV_ORIGINS is only set in .dev.vars: wrangler dev rewrites the host, so local origins are listed there.
  if (env && env.DEV_ORIGINS && String(env.DEV_ORIGINS).split(',').includes(o)) return true;
  try { return new URL(o).host === new URL(request.url).host; } catch { return false; }
}

function fail(message, status = 400) { const e = new Error(message); e.expose = true; e.status = status; throw e; }
const body = async (req) => { try { return await req.json(); } catch { fail('Bad request'); } };
const str = (v, max, name) => { const s = String(v ?? '').trim(); if (s.length > max) fail(`${name} is too long (${max} characters at most).`); return s; };
const slugify = (s) => String(s).toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 90);
const pageKeys = () => Object.keys(PAGES).map((s) => '/' + s);

async function api(req, env, settings, parts, url) {
  const [area, id, sub] = parts;
  const M = req.method;
  const db = env.DB;

  /* ---------- dashboard ---------- */
  if (area === 'summary' && M === 'GET') {
    const [posts, msgs, edits, redirects, activity, recent] = await db.batch([
      db.prepare("SELECT SUM(status = 'published') AS published, SUM(status = 'draft') AS drafts, MAX(updated_at) AS updated FROM posts"),
      db.prepare('SELECT COUNT(*) AS total, SUM(read = 0) AS unread FROM submissions'),
      db.prepare('SELECT COUNT(*) AS n FROM overrides'),
      db.prepare('SELECT COUNT(*) AS n, SUM(hits) AS hits FROM redirects'),
      db.prepare('SELECT at, action, detail FROM activity ORDER BY id DESC LIMIT 8'),
      db.prepare('SELECT id, form, name, email, created_at, read FROM submissions ORDER BY id DESC LIMIT 5'),
    ]);
    const media = await env.MEDIA.list({ prefix: 'm/', limit: 1000 });
    return json({
      posts: posts.results[0], messages: msgs.results[0], edits: edits.results[0].n, redirects: redirects.results[0],
      media: media.keys.length, activity: activity.results, recent: recent.results,
      banner: { ...DEFAULTS.banner, ...(settings.banner || {}) }, webhook: !!settings.webhook,
    });
  }

  /* ---------- articles ---------- */
  if (area === 'posts') {
    if (M === 'GET' && !id) return json({ posts: (await db.prepare(`SELECT ${LIST_COLS} FROM posts ORDER BY date DESC, slug`).all()).results.map(toPost), topics: TOPICS });
    if (M === 'GET' && id && sub === 'revisions') return json({ revisions: (await db.prepare('SELECT id, title, saved_at, length(html) AS size FROM post_revisions WHERE slug = ?1 ORDER BY id DESC LIMIT 25').bind(id).all()).results });
    if (M === 'GET' && id) {
      const post = toPost(await db.prepare('SELECT * FROM posts WHERE slug = ?1').bind(id).first());
      if (!post) fail('That article no longer exists.', 404);
      const last = await db.prepare("SELECT at FROM activity WHERE action = 'social' AND instr(detail, ?1) > 0 ORDER BY id DESC LIMIT 1").bind(`(/blog/f/${id})`).first();
      return json({ post, topics: TOPICS, social: { configured: !!settings.social_webhook, lastSent: last ? last.at : null } });
    }
    if (M === 'POST' && id && sub === 'share') return sharePost(env, settings, id, await body(req));
    if (M === 'POST' && id && sub === 'restore') {
      const { revision } = await body(req);
      const rev = await db.prepare('SELECT * FROM post_revisions WHERE id = ?1 AND slug = ?2').bind(Number(revision), id).first();
      const cur = await db.prepare('SELECT * FROM posts WHERE slug = ?1').bind(id).first();
      if (!rev || !cur) fail('That version no longer exists.', 404);
      await db.batch([
        db.prepare('INSERT INTO post_revisions (slug, title, html, excerpt) VALUES (?1, ?2, ?3, ?4)').bind(id, cur.title, cur.html, cur.excerpt),
        db.prepare("UPDATE posts SET title = ?2, html = ?3, excerpt = ?4, updated_at = datetime('now') WHERE slug = ?1").bind(id, rev.title, rev.html, rev.excerpt),
      ]);
      await log(env, 'article', `Restored an earlier version of “${rev.title}”`);
      return json({ ok: true });
    }
    if (M === 'POST' || M === 'PUT') return savePost(env, await body(req), M === 'PUT' ? id : null);
    if (M === 'DELETE' && id) {
      const cur = await db.prepare('SELECT title, status FROM posts WHERE slug = ?1').bind(id).first();
      if (!cur) fail('That article no longer exists.', 404);
      await db.batch([db.prepare('DELETE FROM posts WHERE slug = ?1').bind(id), db.prepare('DELETE FROM post_revisions WHERE slug = ?1').bind(id)]);
      await log(env, 'article', `Deleted “${cur.title}”`);
      return json({ ok: true });
    }
  }

  /* ---------- built-in pages: search text and edited text ---------- */
  if (area === 'pages' && M === 'GET') {
    applySettings(settings);
    const [metas, counts, posts] = await db.batch([
      db.prepare('SELECT slug, title, description FROM page_meta'),
      db.prepare('SELECT page, COUNT(*) AS n FROM overrides GROUP BY page'),
      db.prepare(`SELECT ${LIST_COLS} FROM posts WHERE status = 'published' ORDER BY date DESC, slug`),
    ]);
    CONTENT.posts = posts.results.map(toPost);
    const meta = Object.fromEntries(metas.results.map((r) => [r.slug, r]));
    const count = Object.fromEntries(counts.results.map((r) => [r.page, r.n]));
    const pages = Object.entries(PAGES).map(([slug, make]) => {
      const pg = make(), key = '/' + slug;
      return { path: key, title: pg.title, description: pg.description, section: pg.section || (slug === '' ? 'home' : 'other'),
        seoTitle: meta[key] ? meta[key].title || '' : '', seoDescription: meta[key] ? meta[key].description || '' : '', edits: count[key] || 0, hidden: !!pg.noindex };
    });
    return json({ pages, globalEdits: count['*'] || 0 });
  }
  if (area === 'page-meta' && M === 'PUT') {
    const b = await body(req);
    if (!pageKeys().includes(b.path)) fail('Unknown page.');
    const title = str(b.title, 120, 'The search title'), description = str(b.description, 320, 'The search description');
    if (!title && !description) await db.prepare('DELETE FROM page_meta WHERE slug = ?1').bind(b.path).run();
    else await db.prepare("INSERT INTO page_meta (slug, title, description, updated_at) VALUES (?1, ?2, ?3, datetime('now')) ON CONFLICT(slug) DO UPDATE SET title = excluded.title, description = excluded.description, updated_at = excluded.updated_at").bind(b.path, title || null, description || null).run();
    await log(env, 'page', `Updated search text for ${b.path}`);
    return json({ ok: true });
  }
  if (area === 'page-videos') {
    const all = settings.page_videos && typeof settings.page_videos === 'object' ? settings.page_videos : {};
    if (M === 'GET') return json({ videos: all[url.searchParams.get('page')] || [] });
    if (M === 'PUT') {
      const b = await body(req);
      if (!pageKeys().includes(b.path)) fail('Unknown page.');
      let videos;
      try { videos = await cleanPageVideos(env, b.videos); } catch (e) { fail(e.message); }
      const next = { ...all };
      if (videos.length) next[b.path] = videos; else delete next[b.path];
      await setSetting(env, 'page_videos', next);
      await log(env, 'page', `Updated the videos on ${b.path} (${videos.length})`);
      return json({ ok: true, videos });
    }
  }
  if (area === 'overrides') {
    if (M === 'GET') {
      const page = url.searchParams.get('page');
      const rows = page
        ? (await db.prepare("SELECT id, page, original, replacement, updated_at FROM overrides WHERE page = ?1 OR page = '*' ORDER BY id DESC").bind(page).all()).results
        : (await db.prepare('SELECT id, page, original, replacement, updated_at FROM overrides ORDER BY id DESC').all()).results;
      return json({ overrides: rows });
    }
    if (M === 'POST') {
      const b = await body(req);
      const page = b.page === '*' ? '*' : String(b.page || '');
      if (page !== '*' && !pageKeys().includes(page)) fail('Unknown page.');
      const original = String(b.original || '');
      if (!original || original.length > 20000) fail('Nothing to change.');
      const replacement = sanitize(b.replacement, 'inline');
      if (!textOf(replacement)) fail('The text cannot be empty. To remove a change, use Revert.');
      if (replacement.length > 20000) fail('That text is too long.');
      // If this text is itself an earlier change, update that change instead of stacking a new one.
      const prior = await db.prepare('SELECT id, original FROM overrides WHERE page = ?1 AND replacement = ?2 ORDER BY id DESC LIMIT 1').bind(page, original).first();
      if (prior) {
        if (prior.original === replacement) await db.prepare('DELETE FROM overrides WHERE id = ?1').bind(prior.id).run();
        else await db.prepare("UPDATE overrides SET replacement = ?2, updated_at = datetime('now') WHERE id = ?1").bind(prior.id, replacement).run();
      } else if (original !== replacement) {
        await db.prepare('INSERT INTO overrides (page, original, replacement) VALUES (?1, ?2, ?3)').bind(page, original, replacement).run();
      }
      await log(env, 'page', `Edited text ${page === '*' ? 'in the header or footer' : 'on ' + page}: “${textOf(replacement).slice(0, 80)}”`);
      return json({ ok: true, replacement });
    }
    if (M === 'DELETE' && id) {
      if (id === 'page') {
        const page = url.searchParams.get('page');
        await db.prepare('DELETE FROM overrides WHERE page = ?1').bind(page).run();
        await log(env, 'page', `Reverted every text change on ${page}`);
        return json({ ok: true });
      }
      const row = await db.prepare('SELECT page, replacement FROM overrides WHERE id = ?1').bind(Number(id)).first();
      await db.prepare('DELETE FROM overrides WHERE id = ?1').bind(Number(id)).run();
      if (row) await log(env, 'page', `Reverted a text change on ${row.page === '*' ? 'every page' : row.page}`);
      return json({ ok: true });
    }
  }

  /* ---------- settings ---------- */
  if (area === 'settings') {
    if (M === 'GET') {
      const values = {};
      for (const k of Object.keys(DEFAULTS)) if (k !== 'origin') values[k] = settings[k] ?? DEFAULTS[k];
      return json({ values, defaults: DEFAULTS, webhook: settings.webhook || '', socialWebhook: settings.social_webhook || '', notifyEmail: alertEmail(settings), username: USERNAME, recoveryEmail: recoveryEmail(settings), emailReady: !!env.EMAIL });
    }
    if (M === 'PUT') {
      const b = await body(req);
      const clean = cleanSettings(b.values || {});
      for (const [k, v] of Object.entries(clean)) await setSetting(env, k, v);
      if ('webhook' in b) {
        const w = str(b.webhook, 500, 'The webhook address');
        if (w && !/^https:\/\/[^\s]+$/.test(w)) fail('The webhook address must start with https://');
        await setSetting(env, 'webhook', w);
      }
      if ('notifyEmail' in b) {
        const m = str(b.notifyEmail, 200, 'The alert email').toLowerCase();
        if (m && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m)) fail('Enter a valid email address for new-message alerts, or leave it empty to turn them off.');
        await setSetting(env, 'notify_email', m);
      }
      if ('socialWebhook' in b) {
        const w = str(b.socialWebhook, 500, 'The social posting address');
        if (w && !/^https:\/\/[^\s]+$/.test(w)) fail('The social posting address must start with https://');
        await setSetting(env, 'social_webhook', w);
      }
      await log(env, 'settings', `Updated ${Object.keys(clean).concat('webhook' in b || 'notifyEmail' in b ? ['notifications'] : [], 'socialWebhook' in b ? ['social posting'] : []).join(', ')}`);
      return json({ ok: true });
    }
  }

  /* ---------- media library (Workers KV) ---------- */
  if (area === 'media') {
    if (id === 'video') {
      const [status, out] = await videoApi(env, req, parts, { slugify, log });
      return json(out, status);
    }
    if (M === 'GET') {
      const out = [];
      let cursor;
      do {
        const page = await env.MEDIA.list({ prefix: 'm/', cursor, limit: 1000 });
        for (const k of page.keys) if (!(k.metadata && k.metadata.hidden)) out.push({ key: k.name, url: '/media/' + k.name.slice(2), ...(k.metadata || {}), ...(k.metadata && k.metadata.chunks ? { video: true } : {}) });
        cursor = page.list_complete ? null : page.cursor;
      } while (cursor);
      out.sort((a, b) => String(b.at || '').localeCompare(String(a.at || '')));
      return json({ media: out, used: out.reduce((n, m) => n + (Number(m.size) || 0), 0), maxVideo: MAX_VIDEO });
    }
    if (M === 'POST') {
      const form = await req.formData();
      const file = form.get('file');
      if (!file || typeof file === 'string') fail('Choose a file to upload.');
      const TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif', 'application/pdf'];
      if (!TYPES.includes(file.type)) fail('Upload a JPG, PNG, WebP, GIF, AVIF or PDF file.');
      if (file.size > 20 * 1024 * 1024) fail('Files can be up to 20 MB.');
      const ext = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif', 'image/avif': 'avif', 'application/pdf': 'pdf' }[file.type];
      const base = slugify(String(file.name).replace(/\.[a-z0-9]+$/i, '')) || 'file';
      const key = `m/${Date.now().toString(36)}-${base}.${ext}`;
      const meta = { name: String(file.name).slice(0, 120), type: file.type, size: file.size, at: new Date().toISOString(), w: Number(form.get('w')) || 0, h: Number(form.get('h')) || 0 };
      await env.MEDIA.put(key, await file.arrayBuffer(), { metadata: meta });
      await log(env, 'media', `Uploaded ${meta.name}`);
      return json({ ok: true, key, url: '/media/' + key.slice(2), ...meta });
    }
    if (M === 'DELETE' && id) {
      const key = parts.slice(1).join('/');
      if (!key.startsWith('m/')) fail('Unknown file.');
      const { metadata } = await env.MEDIA.getWithMetadata(key);
      if (metadata && metadata.chunks) await deleteVideoParts(env, key.slice(2), metadata.chunks);
      await env.MEDIA.delete(key);
      await log(env, 'media', `Deleted ${key.slice(2)}`);
      return json({ ok: true });
    }
  }

  /* ---------- inbox ---------- */
  if (area === 'submissions') {
    if (M === 'GET' && id === 'export') {
      const rows = (await db.prepare('SELECT * FROM submissions ORDER BY id DESC').all()).results;
      const cell = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
      const lines = [['Received', 'Form', 'Name', 'Email', 'Page', 'Message'].map(cell).join(',')];
      for (const r of rows) lines.push([r.created_at, r.form, r.name, r.email, r.page, JSON.parse(r.data).map(([k, v]) => `${k}: ${v}`).join('\n')].map(cell).join(','));
      return new Response(lines.join('\r\n'), { headers: { ...SECURITY, 'content-type': 'text/csv; charset=utf-8', 'content-disposition': 'attachment; filename="polley-wealth-messages.csv"' } });
    }
    if (M === 'GET') {
      const rows = (await db.prepare('SELECT * FROM submissions ORDER BY id DESC LIMIT 1000').all()).results;
      return json({ submissions: rows.map((r) => ({ ...r, data: JSON.parse(r.data) })), replyFrom: alertEmail(settings) || recoveryEmail(settings) });
    }
    if (M === 'PUT' && id) {
      const b = await body(req);
      if ('read' in b) await db.prepare('UPDATE submissions SET read = ?2 WHERE id = ?1').bind(Number(id), b.read ? 1 : 0).run();
      if ('starred' in b) await db.prepare('UPDATE submissions SET starred = ?2 WHERE id = ?1').bind(Number(id), b.starred ? 1 : 0).run();
      return json({ ok: true });
    }
    if (M === 'DELETE' && id) {
      await db.prepare('DELETE FROM submissions WHERE id = ?1').bind(Number(id)).run();
      await log(env, 'message', 'Deleted a message');
      return json({ ok: true });
    }
  }

  /* ---------- redirects ---------- */
  if (area === 'redirects') {
    if (M === 'GET') return json({ redirects: (await db.prepare('SELECT * FROM redirects ORDER BY created_at DESC, source').all()).results });
    if (M === 'POST') {
      const b = await body(req);
      const source = '/' + str(b.source, 500, 'The old address').replace(/^https?:\/\/[^/]+/i, '').replace(/^\/+/, '').replace(/\/+$/, '');
      const target = safeUrl(str(b.target, 500, 'The new address'));
      if (source === '/' || !target) fail('Enter an old address (like /old-page) and where it should go.');
      if (source === target) fail('A page cannot redirect to itself.');
      const code = Number(b.code) === 302 ? 302 : 301;
      await db.prepare('INSERT INTO redirects (source, target, code) VALUES (?1, ?2, ?3) ON CONFLICT(source) DO UPDATE SET target = excluded.target, code = excluded.code').bind(source, target, code).run();
      await log(env, 'redirect', `${source} → ${target}`);
      return json({ ok: true });
    }
    if (M === 'DELETE') {
      const source = url.searchParams.get('source');
      await db.prepare('DELETE FROM redirects WHERE source = ?1').bind(source).run();
      await log(env, 'redirect', `Removed ${source}`);
      return json({ ok: true });
    }
  }

  if (area === 'activity' && M === 'GET') return json({ activity: (await db.prepare('SELECT * FROM activity ORDER BY id DESC LIMIT 300').all()).results });

  /* ---------- security ---------- */
  if (area === 'password' && M === 'POST') {
    const b = await body(req);
    const r = await changePassword(env, settings, b.current, b.next);
    return json(r.body, r.status, r.cookie ? { 'set-cookie': r.cookie } : {});
  }
  if (area === 'recovery' && M === 'PUT') {
    const b = await body(req);
    const email = str(b.email, 200, 'Email').toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fail('Enter a valid email address.');
    await setSetting(env, 'recovery_email', email);
    await log(env, 'security', `Password reset email changed to ${email}`);
    return json({ ok: true, email });
  }
  if (area === 'sessions' && M === 'DELETE') {
    const r = await signOutEverywhere(env, settings);
    return json(r.body, r.status, { 'set-cookie': r.cookie });
  }

  fail('Not found', 404);
}

/* Validate settings from the panel. Unknown keys are ignored. */
function cleanSettings(v) {
  const out = {};
  const pairs = (arr, max, name, urlCheck) => {
    if (!Array.isArray(arr)) fail(`${name} must be a list.`);
    if (arr.length > max) fail(`${name}: ${max} rows at most.`);
    return arr.map(([a, b]) => [str(a, 120, name), urlCheck ? (safeUrl(str(b, 500, name)) || fail(`${name}: “${b}” is not a valid link.`)) : str(b, 120, name)]).filter(([a, b]) => a && b);
  };
  if ('name' in v) out.name = str(v.name, 120, 'Firm name') || fail('The firm name cannot be empty.');
  if ('email' in v) { out.email = str(v.email, 200, 'Email'); if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(out.email)) fail('Enter a valid email address.'); }
  if ('phone' in v) { out.phone = str(v.phone, 40, 'Phone'); if (out.phone.replace(/\D/g, '').length < 10) fail('Enter a phone number with area code.'); }
  if ('book' in v) out.book = safeUrl(str(v.book, 500, 'Booking link')) || fail('The booking link must start with https://');
  if ('address' in v) { if (!Array.isArray(v.address) || !v.address.length || v.address.length > 4) fail('The address needs one to four lines.'); out.address = v.address.map((l) => str(l, 120, 'Address')).filter(Boolean); }
  if ('hours' in v) out.hours = pairs(v.hours, 10, 'Hours', false);
  if ('social' in v) out.social = pairs(v.social, 12, 'Social links', true);
  if ('docs' in v) out.docs = pairs(v.docs, 20, 'Documents', true);
  if ('blurb' in v) out.blurb = sanitize(str(v.blurb, 400, 'Footer description'), 'inline');
  if ('legal' in v) out.legal = sanitize(str(v.legal, 2000, 'Footer disclosure'), 'inline');
  if ('analytics' in v) { out.analytics = str(v.analytics, 40, 'Analytics ID').toUpperCase(); if (out.analytics && !/^G-[A-Z0-9]{4,}$/.test(out.analytics)) fail('The Google Analytics ID looks like G-XXXXXXXXXX.'); }
  if ('banner' in v) {
    const b = v.banner || {};
    out.banner = { on: !!b.on, text: sanitize(str(b.text, 400, 'Announcement'), 'inline'), label: str(b.label, 60, 'Announcement link label'), href: b.href ? safeUrl(str(b.href, 500, 'Announcement link')) || fail('The announcement link is not valid.') : '' };
    if (out.banner.on && !out.banner.text) fail('Write the announcement before switching it on.');
  }
  return out;
}

/* Create or update an article. */
async function savePost(env, b, currentSlug) {
  const db = env.DB;
  const title = str(b.title, 200, 'The title');
  if (!title) fail('Give the article a title.');
  let slug = slugify(b.slug || title);
  if (!slug) fail('The web address needs letters or numbers.');
  const date = /^\d{4}-\d{2}-\d{2}$/.test(b.date || '') ? b.date : new Date().toISOString().slice(0, 10);
  const categories = (Array.isArray(b.categories) ? b.categories : []).map((c) => str(c, 40, 'A topic')).filter(Boolean).slice(0, 10);
  const html = sanitize(String(b.html || ''), 'rich');
  if (html.length > 300000) fail('The article is too long.');
  const plain = textOf(html);
  let excerpt = str(b.excerpt, 400, 'The summary');
  if (!excerpt) excerpt = plain.length > 190 ? plain.slice(0, 190).replace(/\s+\S*$/, '') + '…' : plain;
  const minutes = Math.max(1, Math.round(plain.split(' ').filter(Boolean).length / 230));
  let image = null;
  if (b.image && b.image.src) {
    const src = safeUrl(b.image.src);
    if (src) image = { src, w: Math.max(0, Number(b.image.w) || 0), h: Math.max(0, Number(b.image.h) || 0) };
  }
  const coverInBody = image ? html.includes(`src="${image.src}"`) : false;
  const status = b.status === 'published' ? 'published' : 'draft';
  const seoTitle = str(b.seoTitle, 120, 'The search title') || null;
  const seoDescription = str(b.seoDescription, 320, 'The search description') || null;

  const existing = currentSlug ? await db.prepare('SELECT * FROM posts WHERE slug = ?1').bind(currentSlug).first() : null;
  if (currentSlug && !existing) fail('That article no longer exists.', 404);
  if (slug !== currentSlug) {
    const taken = await db.prepare('SELECT 1 FROM posts WHERE slug = ?1').bind(slug).first();
    if (taken) {
      if (!currentSlug && !b.slug) { let n = 2; while (await db.prepare('SELECT 1 FROM posts WHERE slug = ?1').bind(`${slug}-${n}`).first()) n++; slug = `${slug}-${n}`; }
      else fail('Another article already uses that web address.');
    }
  }
  const vals = [slug, title, date, JSON.stringify(categories), excerpt, image ? JSON.stringify(image) : null, coverInBody ? 1 : 0, minutes, html, status, seoTitle, seoDescription];
  const stmts = [];
  if (existing) {
    if (existing.html !== html || existing.title !== title) {
      stmts.push(db.prepare('INSERT INTO post_revisions (slug, title, html, excerpt) VALUES (?1, ?2, ?3, ?4)').bind(slug, existing.title, existing.html, existing.excerpt));
    }
    stmts.push(db.prepare(`UPDATE posts SET slug = ?1, title = ?2, date = ?3, categories = ?4, excerpt = ?5, image = ?6, cover_in_body = ?7, minutes = ?8, html = ?9, status = ?10, seo_title = ?11, seo_description = ?12, updated_at = datetime('now') WHERE slug = ?13`).bind(...vals, currentSlug));
    if (slug !== currentSlug) {
      stmts.push(db.prepare('UPDATE post_revisions SET slug = ?1 WHERE slug = ?2').bind(slug, currentSlug));
      if (existing.status === 'published') stmts.push(db.prepare("INSERT INTO redirects (source, target, code) VALUES (?1, ?2, 301) ON CONFLICT(source) DO UPDATE SET target = excluded.target").bind(`/blog/f/${currentSlug}`, `/blog/f/${slug}`));
    }
    stmts.push(db.prepare('DELETE FROM post_revisions WHERE slug = ?1 AND id NOT IN (SELECT id FROM post_revisions WHERE slug = ?1 ORDER BY id DESC LIMIT 25)').bind(slug));
  } else {
    stmts.push(db.prepare('INSERT INTO posts (slug, title, date, categories, excerpt, image, cover_in_body, minutes, html, status, seo_title, seo_description) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12)').bind(...vals));
  }
  await db.batch(stmts);
  const verb = !existing ? 'Created' : existing.status !== status ? (status === 'published' ? 'Published' : 'Unpublished') : 'Updated';
  await log(env, 'article', `${verb} “${title}”`);
  return json({ ok: true, slug, status });
}

/* Send a published article to the social posting tool (a Zapier, Make or Buffer webhook), which posts it to the firm's channels. */
async function sharePost(env, settings, slug, b) {
  const hook = settings.social_webhook;
  if (!hook || !/^https:\/\//.test(hook)) fail('Set up social posting first, under Site settings → Integrations.');
  const post = toPost(await env.DB.prepare(`SELECT ${LIST_COLS} FROM posts WHERE slug = ?1`).bind(slug).first());
  if (!post) fail('That article no longer exists.', 404);
  if (post.status !== 'published') fail('Publish the article before sharing it.');
  const text = str(b.text, 3000, 'The post');
  if (!text) fail('Write the post first.');
  const origin = SITE.origin;
  const link = `${origin}/blog/f/${slug}`;
  const image = post.image && post.image.src ? (post.image.src.startsWith('/') ? origin + post.image.src : post.image.src) : null;
  let res;
  try {
    res = await fetch(hook, {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        text, title: post.title, url: link, summary: post.excerpt, image, topics: post.categories, date: post.date,
        hashtags: post.categories.map((c) => '#' + c.replace(/[^A-Za-z0-9]/g, '')).join(' '), sent: new Date().toISOString(),
      }),
    });
  } catch { fail('The social posting tool could not be reached. Check the address under Site settings → Integrations.', 502); }
  if (!res.ok) fail(`The social posting tool answered with an error (${res.status}). Check the address under Site settings → Integrations.`, 502);
  await log(env, 'social', `Sent “${post.title}” to social media (/blog/f/${slug})`);
  return json({ ok: true, sentAt: new Date().toISOString().replace('T', ' ').slice(0, 19) });
}
