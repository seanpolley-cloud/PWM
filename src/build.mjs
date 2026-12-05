// Builds every page in src/pages into public/<slug>.html, plus public/sitemap.xml.  Run: node src/build.mjs
// A page module exports one page object, or an array of them (the blog posts do this).
import { readdir, writeFile, mkdir } from 'node:fs/promises';
import { render } from './layout.mjs';
import { SITE } from './site.mjs';
import { POSTS } from './blog.mjs';

const dir = new URL('./pages/', import.meta.url);
const out = new URL('../public/', import.meta.url);
const files = (await readdir(dir)).filter((f) => f.endsWith('.mjs')).sort();
const required = ['slug', 'title', 'description', 'body'];
const urls = [];

for (const f of files) {
  const { default: mod } = await import(new URL(f, dir));
  for (const page of Array.isArray(mod) ? mod : [mod]) {
    const missing = required.filter((k) => page[k] === undefined);
    if (missing.length) throw new Error(`${f} (${page.slug}) is missing ${missing.join(', ')}`);
    const name = page.slug === '' ? 'index' : page.slug;
    const file = new URL(`${name}.html`, out);
    await mkdir(new URL('.', file), { recursive: true });
    await writeFile(file, render(page));
    if (page.slug !== '404' && !page.noindex) urls.push([page.slug, page.updated]);
  }
}

await writeFile(new URL('sitemap.xml', out), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(([s, d]) => `  <url><loc>${SITE.origin}/${s}</loc>${d ? `<lastmod>${d}</lastmod>` : ''}</url>`).join('\n')}
</urlset>
`);
// Old-site addresses that moved: posts whose old address had curly apostrophes, and the old sitemaps.
await writeFile(new URL('_redirects', out), [
  '/blog/f /blog 301',
  '/sitemap.website.xml /sitemap.xml 301',
  '/sitemap.blog.xml /sitemap.xml 301',
  '/sitemap.ola.xml /sitemap.xml 301',
  ...POSTS.filter((p) => p.oldSlug !== p.slug).flatMap((p) => [
    `/blog/f/${p.oldSlug} /blog/f/${p.slug} 301`,
    `/blog/f/${decodeURIComponent(p.oldSlug)} /blog/f/${p.slug} 301`,
  ]),
].join('\n') + '\n');
await writeFile(new URL('robots.txt', out), `User-agent: *\nAllow: /\n\nSitemap: ${SITE.origin}/sitemap.xml\n`);

console.log(`built ${urls.length + 1} pages from ${files.length} page files, and sitemap.xml`);
