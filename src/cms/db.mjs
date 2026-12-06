// Reading and writing the content database (Cloudflare D1, bound as env.DB).
import SEED_POSTS from '../data/posts.json' with { type: 'json' };

const LIST_COLS = 'slug, title, date, categories, excerpt, image, cover_in_body, minutes, status, seo_title, seo_description, updated_at';
const json = (v, d) => { try { return v == null ? d : JSON.parse(v); } catch { return d; } };

export function toPost(r) {
  if (!r) return null;
  return {
    slug: r.slug, title: r.title, date: r.date, categories: json(r.categories, []), excerpt: r.excerpt || '',
    image: json(r.image, null), coverInBody: !!r.cover_in_body, minutes: r.minutes || 1, html: r.html,
    status: r.status, seoTitle: r.seo_title || '', seoDescription: r.seo_description || '', updatedAt: r.updated_at,
  };
}

export function settingsFromRows(rows) {
  const s = {};
  for (const r of rows || []) s[r.key] = json(r.value, null);
  return s;
}

/* Everything one public page needs, in a single round trip. */
export async function loadState(env, { path, pageKey, needPosts, postSlug, drafts = false }) {
  const db = env.DB;
  const stmts = [
    db.prepare('SELECT key, value FROM settings'),
    db.prepare('SELECT target, code FROM redirects WHERE source = ?1 OR source = ?2 LIMIT 1').bind(path, safeDecode(path)),
    db.prepare('SELECT title, description FROM page_meta WHERE slug = ?1').bind(pageKey),
    db.prepare("SELECT id, original, replacement FROM overrides WHERE page = ?1 OR page = '*' ORDER BY id").bind(pageKey),
  ];
  if (needPosts) stmts.push(db.prepare(`SELECT ${LIST_COLS} FROM posts WHERE status = 'published' ORDER BY date DESC, slug`));
  if (postSlug) stmts.push(db.prepare(`SELECT * FROM posts WHERE slug = ?1 ${drafts ? '' : "AND status = 'published'"}`).bind(postSlug));
  const res = await db.batch(stmts);
  const [settings, redirect, meta, overrides] = res;
  const posts = needPosts ? res[4].results.map(toPost) : [];
  const post = postSlug ? toPost(res[needPosts ? 5 : 4].results[0]) : null;
  return {
    settings: settingsFromRows(settings.results), redirect: redirect.results[0] || null, meta: meta.results[0] || null,
    overrides: overrides.results, posts, post,
  };
}

/* Used when the database cannot be reached: built-in settings and the articles bundled with the site. */
export function fallbackState({ postSlug }) {
  const posts = SEED_POSTS.map((p) => ({ ...p, status: 'published' }));
  return { settings: {}, redirect: null, meta: null, overrides: [], posts, post: postSlug ? posts.find((p) => p.slug === postSlug) || null : null, fallback: true };
}

export function safeDecode(s) { try { return decodeURIComponent(s); } catch { return s; } }

export async function getSettings(env) {
  return settingsFromRows((await env.DB.prepare('SELECT key, value FROM settings').all()).results);
}

export async function setSetting(env, key, value) {
  await env.DB.prepare("INSERT INTO settings (key, value, updated_at) VALUES (?1, ?2, datetime('now')) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at")
    .bind(key, JSON.stringify(value)).run();
}

export async function log(env, action, detail = '') {
  try { await env.DB.prepare('INSERT INTO activity (action, detail) VALUES (?1, ?2)').bind(action, String(detail).slice(0, 500)).run(); } catch { /* logging never blocks a change */ }
}

export { LIST_COLS };
