// Inside Wealth blog: the pieces the blog pages share.
// Posts live in the content database (seeded from src/data/posts.json, which is also the fallback if the database is unreachable).
// Each post: { slug, title, date, categories, excerpt, image: {src,w,h} | null, minutes, html }
// CONTENT.posts holds the published posts, newest first, for the request being rendered.
export const CONTENT = { posts: [] };

/* Topics offered as filters on the blog index, in this order. */
export const TOPICS = ['Wealth Planning', 'Retirement Planning', 'Estate Planning', 'Tax Planning', 'Investing', 'Family Planning', 'Business Owners', 'Career Planning', 'Philanthropy'];

export const url = (p) => `/blog/f/${p.slug}`;
export const when = (d) => new Date(`${d}T12:00:00Z`).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
const short = (d) => new Date(`${d}T12:00:00Z`).toLocaleDateString('en-US', { year: 'numeric', month: 'short', timeZone: 'UTC' });
export const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

/* The topic shown above a title: the first of the post's categories that is also a filter topic. */
export const topic = (p) => p.categories.find((c) => TOPICS.includes(c)) || p.categories[0] || 'Inside Wealth';

/* One row in an article list. */
export const row = (p) => `<li data-topics="${esc(p.categories.join('|'))}"><a href="${url(p)}">
  <span class="posts__date">${short(p.date)}</span>
  <div class="posts__main"><p class="posts__topic">${esc(topic(p))}</p><h3>${esc(p.title)}</h3><p class="posts__x">${esc(p.excerpt)}</p></div>
  <span class="posts__min">${p.minutes} min</span><i aria-hidden="true">→</i>
</a></li>`;

/* A card for a related article. */
export const card = (p, i = 0) => `<a class="pcard" data-reveal style="--d:${i * 0.06}s" href="${url(p)}">
  ${p.image ? `<span class="pcard__img"><img src="${p.image.src}" alt="" width="${p.image.w}" height="${p.image.h}" loading="lazy"></span>` : ''}
  <p class="posts__topic">${esc(topic(p))}</p><h3>${esc(p.title)}</h3><p class="pcard__x">${esc(p.excerpt)}</p>
  <span class="tile__go">${when(p.date)}<i aria-hidden="true">→</i></span>
</a>`;

/* Up to n other posts, those sharing the most topics first, newer first among equals. */
export function related(post, n = 3) {
  return CONTENT.posts.filter((p) => p.slug !== post.slug)
    .map((p) => [p.categories.filter((c) => post.categories.includes(c)).length, p])
    .sort((a, b) => b[0] - a[0] || b[1].date.localeCompare(a[1].date))
    .slice(0, n).map(([, p]) => p);
}
