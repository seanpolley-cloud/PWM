// One page per Inside Wealth article, at /blog/f/<slug> (the same addresses the old site used).
import { hero, section, note, link, btn } from '../ui.mjs';
import { SITE } from '../site.mjs';
import { CONTENT, url, when, esc, topic, card, related } from '../blog.mjs';

const ASSESS = 'https://myfiveminute.azurewebsites.net/quiz/SelectQuiz/seanpolley';

// Cover images are designed graphics, often with words in them, so they are shown whole above the text, never cropped.
const cover = (p) => (p.image && !p.coverInBody
  ? `<figure class="article__cover"><img src="${p.image.src}" alt="" width="${p.image.w}" height="${p.image.h}"></figure>`
  : '');

function page(post, i) {
  const POSTS = CONTENT.posts, newer = POSTS[i - 1], older = POSTS[i + 1];
  const schema = {
    '@context': 'https://schema.org', '@type': 'BlogPosting',
    headline: post.title, description: post.excerpt, datePublished: post.date,
    mainEntityOfPage: `${SITE.origin}${url(post)}`,
    ...(post.image ? { image: `${SITE.origin}${post.image.src}` } : {}),
    author: { '@type': 'Organization', name: SITE.name, url: SITE.origin },
    publisher: { '@type': 'Organization', name: SITE.name, logo: { '@type': 'ImageObject', url: `${SITE.origin}/img/apple-touch-icon.png` } },
  };
  return {
    slug: `blog/f/${post.slug}`,
    section: 'insights',
    type: 'article',
    title: post.title,
    description: post.excerpt,
    updated: post.date,
    image: post.image ? post.image.src : undefined,
    head: `<meta property="article:published_time" content="${post.date}">\n<script type="application/ld+json">${JSON.stringify(schema).replace(/</g, '\\u003c')}</script>`,
    body: [
      hero({
        cls: 'phero--post',
        crumb: ['Inside Wealth', '/blog'],
        eyebrow: esc(topic(post)),
        title: esc(post.title),
        meta: `<dl class="pmeta"><div><dt>Published</dt><dd><time datetime="${post.date}">${when(post.date)}</time></dd></div><div><dt>Reading time</dt><dd>${post.minutes} min</dd></div></dl>`,
      }),

      `<section class="sec article-sec"><div class="wrap article">
  <aside class="article__aside">
    <p class="eyebrow">Topics</p>
    <ul class="article__topics">${post.categories.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
    <div class="article__ask"><p>Questions about your own situation?</p>${link('Talk with an advisor', '/contact')}</div>
  </aside>
  <article class="prose prose--article">${cover(post)}${post.html}</article>
</div></section>`,

      section({
        tone: 'stone',
        body: `<div class="offset">${note('Not sure where to start? Give it five minutes.', 'A short assessment shows where your planning stands today, and whether there is a strong foundation for a conversation.', btn('Take the 5-minute assessment', ASSESS) + link('Book a call', SITE.book))}</div>`,
      }),

      section({
        eyebrow: 'Keep reading',
        title: 'More from <em>Inside Wealth.</em>',
        body: `<div class="pcards">${related(post).map(card).join('')}</div>
<nav class="pnext" aria-label="More articles">
  ${newer ? `<a href="${url(newer)}"><span>Newer</span><b>${esc(newer.title)}</b></a>` : '<span></span>'}
  ${older ? `<a class="pnext__older" href="${url(older)}"><span>Older</span><b>${esc(older.title)}</b></a>` : ''}
</nav>
<div class="actions">${link('All articles', '/blog')}</div>`,
      }),
    ].join('\n'),
  };
}

export default () => CONTENT.posts.map(page);

// A single article, for previews of drafts in the admin panel.
export const one = (post) => page(post, CONTENT.posts.findIndex((p) => p.slug === post.slug));
