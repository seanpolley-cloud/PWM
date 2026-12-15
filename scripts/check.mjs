// Renders every page and article with the built-in content and checks the editor helpers. Run: npm run check
import { renderSite } from '../src/cms/render.mjs';
import { PAGES } from '../src/pages/index.mjs';
import { fallbackState } from '../src/cms/db.mjs';
import { annotate, applyOverrides, sanitize } from '../src/cms/html.mjs';
import { insertPageVideos } from '../src/cms/video.mjs';

// Pages render here against a failing database stub, so the fallback path logs an error for each one; keep the output to the results.
const realError = console.error;
console.error = (...a) => { if (!String(a[0]).startsWith('content database unavailable')) realError(...a); };

const env = { DB: { batch: () => Promise.reject(new Error('no database in check')), prepare: () => ({ all: () => Promise.reject(new Error('no db')) }) } };
const errors = [];
const get = async (path) => renderSite(new Request('https://polleywealth.com' + path), env, null);

for (const slug of Object.keys(PAGES)) {
  const res = await get('/' + slug);
  const html = await res.text();
  if (slug !== '404' && res.status !== 200) errors.push(`/${slug} returned ${res.status}`);
  if (!html.includes('</html>')) errors.push(`/${slug} is incomplete`);
  if (/undefined|\[object Object\]/.test(html.replace(/<script[\s\S]*?<\/script>/g, ''))) errors.push(`/${slug} contains "undefined" or [object Object]`);
}
for (const p of fallbackState({}).posts) {
  const res = await get('/blog/f/' + p.slug);
  if (res.status !== 200) errors.push(`/blog/f/${p.slug} returned ${res.status}`);
}
if ((await get('/no-such-page')).status !== 404) errors.push('missing page did not return 404');
if ((await get('/sitemap.xml')).status !== 200) errors.push('sitemap failed');
{ // the sitemap must also render from database rows, on a cold start with no articles loaded yet
  const { CONTENT } = await import('../src/blog.mjs');
  CONTENT.posts = [];
  const seed = (await import('../src/data/posts.json', { with: { type: 'json' } })).default;
  const rows = seed.map((p) => ({ slug: p.slug, title: p.title, date: p.date, categories: JSON.stringify(p.categories), excerpt: p.excerpt, image: p.image ? JSON.stringify(p.image) : null, cover_in_body: 0, minutes: p.minutes, status: 'published' }));
  const dbStub = { prepare: () => ({ all: async () => ({ results: rows }), bind() { return this; } }) };
  const r = await renderSite(new Request('https://polleywealth.com/sitemap.xml'), { DB: dbStub }, null);
  const xml = await r.text();
  if (r.status !== 200 || !xml.includes('/blog/f/')) errors.push('sitemap from database rows failed: ' + r.status);
  // the RSS feed that social posting tools watch
  const f = await renderSite(new Request('https://polleywealth.com/feed.xml'), { DB: dbStub }, null);
  const rss = await f.text();
  const items = rss.split('<item>').length - 1;
  if (f.status !== 200 || items < 1 || !rss.includes('<media:content url="https://polleywealth.com/') || /&(?!amp;|lt;|gt;|quot;|#)/.test(rss)) errors.push(`feed failed: ${f.status}, ${items} items`);
}

// Editor markers: every original must be found again in the page, and an override must round-trip.
const home = await (await get('/')).text();
const { originals, globals } = annotate(home);
for (const o of originals) if (!home.includes(o)) errors.push('annotate original not found: ' + o.slice(0, 60));
const swapped = applyOverrides(home, [{ original: originals[5], replacement: 'CHANGED TEXT' }]);
if (!swapped.includes('CHANGED TEXT')) errors.push('override did not apply');
const partial = applyOverrides('<body><p>Contact</p><p>Contact us today</p><a title="Contact">x</a></body>', [{ original: 'Contact', replacement: 'Reach us' }]);
if (partial !== '<body><p>Reach us</p><p>Contact us today</p><a title="Contact">x</a></body>') errors.push('override matched part of other text: ' + partial);
if (sanitize('<p onclick="x()">Hi <script>alert(1)</script><a href="javascript:alert(1)">x</a><em>ok</em></p>', 'rich') !== '<p>Hi <a>x</a><em>ok</em></p>') errors.push('sanitize: ' + sanitize('<p onclick="x()">Hi <script>alert(1)</script><a href="javascript:alert(1)">x</a><em>ok</em></p>', 'rich'));
{
  // Videos: only the site's own uploads, always with controls, never autoplay or outside sources.
  const cases = [
    ['<video src="/media/a-b.mp4" poster="/media/a-b.mp4.poster.jpg" autoplay onerror="x()"></video>', '<video src="/media/a-b.mp4" poster="/media/a-b.mp4.poster.jpg" controls preload="metadata" playsinline></video>'],
    ['<video src="https://evil.example/x.mp4"><source src="x"></video><p>ok</p>', '<p>ok</p>'],
    ['<video src="/media/a.mp4" poster="https://evil.example/p.jpg"></video>', '<video src="/media/a.mp4" controls preload="metadata" playsinline></video>'],
  ];
  for (const [input, want] of cases) { const got = sanitize(input, 'rich'); if (got !== want) errors.push('sanitize video: ' + got); }
}
{
  // Videos placed on a page: each in its own section after the chosen one, text escaped, other sources ignored.
  const page = '<body><main id="top"><section class="a">A</section>\n<section class="b">B</section></main></body>';
  const v = (o) => ({ src: '/media/k1-talk.mp4', poster: '/media/k1-talk.mp4.poster.jpg', w: 1920, h: 1080, heading: '', caption: '', after: 0, ...o });
  const one = insertPageVideos(page, [v({ heading: 'Hi <b>"x"</b>' })]);
  if (!/<section class="a">A<\/section>\n<section class="sec page-video"[\s\S]*<h2>Hi &lt;b&gt;&quot;x&quot;&lt;\/b&gt;<\/h2>[\s\S]*<video src="\/media\/k1-talk.mp4" poster="\/media\/k1-talk.mp4.poster.jpg" width="1920" height="1080" controls[\s\S]*<\/section>\n<section class="b">/.test(one)) errors.push('page video placement: ' + one);
  const last = insertPageVideos(page, [v({ after: 9 })]);
  if (!/<section class="b">B<\/section>\n<section class="sec page-video"[\s\S]*<\/section><\/main>/.test(last)) errors.push('page video after last section: ' + last);
  if (insertPageVideos(page, [v({ src: 'https://evil.example/x.mp4' })]).includes('evil')) errors.push('page video allowed an outside source');
  if (insertPageVideos(page, []) !== page) errors.push('page video changed a page with no videos');
}

console.log(`${Object.keys(PAGES).length} pages, ${fallbackState({}).posts.length} articles rendered; ${originals.length} editable texts on the homepage (${globals.length} in header/footer)`);
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log('all checks passed');
