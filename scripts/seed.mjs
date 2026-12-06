// Writes the SQL that loads the 52 Inside Wealth articles and the old-site redirects into a fresh database.
// Usage: node scripts/seed.mjs > .wrangler/seed.sql && npx wrangler d1 execute polley-cms --remote --file .wrangler/seed.sql
import { readFileSync } from 'node:fs';

const posts = JSON.parse(readFileSync(new URL('../src/data/posts.json', import.meta.url), 'utf8'));
const q = (v) => (v === null || v === undefined ? 'NULL' : `'${String(v).replace(/'/g, "''")}'`);
const out = [];

for (const p of posts) {
  out.push(`INSERT OR IGNORE INTO posts (slug, title, date, categories, excerpt, image, cover_in_body, minutes, html, status) VALUES (${[
    q(p.slug), q(p.title), q(p.date), q(JSON.stringify(p.categories)), q(p.excerpt), q(p.image ? JSON.stringify(p.image) : null),
    p.coverInBody ? 1 : 0, p.minutes, q(p.html), q('published'),
  ].join(', ')});`);
}

const redirects = [['/blog/f', '/blog'], ['/sitemap.website.xml', '/sitemap.xml'], ['/sitemap.blog.xml', '/sitemap.xml'], ['/sitemap.ola.xml', '/sitemap.xml'], ['/wealth-plan-gold', '/financial-plans']];
for (const p of posts) {
  if (p.oldSlug && p.oldSlug !== p.slug) {
    redirects.push([`/blog/f/${p.oldSlug}`, `/blog/f/${p.slug}`]);
    redirects.push([`/blog/f/${decodeURIComponent(p.oldSlug)}`, `/blog/f/${p.slug}`]);
  }
}
for (const [s, t] of redirects) out.push(`INSERT OR IGNORE INTO redirects (source, target, code) VALUES (${q(s)}, ${q(t)}, 301);`);
out.push(`INSERT INTO activity (action, detail) VALUES ('setup', 'Loaded ${posts.length} articles and ${redirects.length} redirects');`);

process.stdout.write(out.join('\n') + '\n');
