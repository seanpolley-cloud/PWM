import { hero, section, tiles, quote, note, link, btn } from '../ui.mjs';
import { CONTENT, TOPICS, url, when, esc, topic, row } from '../blog.mjs';

const QUIZ = 'https://myfiveminute.azurewebsites.net/quiz/selected/seanpolley/?q=';
export default () => {
  const POSTS = CONTENT.posts;
  const [latest] = POSTS;
  const count = (t) => POSTS.filter((p) => p.categories.includes(t)).length;
  return {
  slug: 'blog',
  section: 'insights',
  title: 'Inside Wealth',
  description: 'Inside Wealth, the Polley Wealth Management blog: articles on retirement, tax, estate and investment planning, plus five-minute assessments and short seminars.',
  updated: latest && latest.date,
  body: [
    hero({
      eyebrow: 'Inside Wealth',
      title: 'Inside Wealth. <em>Perspective from the advisors.</em>',
      lede: `${POSTS.length} articles on retirement, taxes, estate planning and investing, written for the questions our clients bring to the table.`,
      actions: (latest ? btn('Read the latest', url(latest)) : '') + link('Browse every article', '#articles'),
    }),

    !latest ? '' : `<section class="sec stone latest">
  <div class="wrap latest__grid${latest.image ? '' : ' latest__grid--text'}">
    ${latest.image ? `<a class="latest__img" href="${url(latest)}" data-reveal><img src="${latest.image.src}" alt="" width="${latest.image.w}" height="${latest.image.h}"></a>` : ''}
    <div class="latest__copy" data-reveal style="--d:.08s">
      <p class="eyebrow"><b>I.</b> Latest article</p>
      <p class="posts__topic">${esc(topic(latest))} · ${when(latest.date)} · ${latest.minutes} min read</p>
      <h2><a href="${url(latest)}">${esc(latest.title)}</a></h2>
      <p>${esc(latest.excerpt)}</p>
      <div class="actions">${btn('Read the article', url(latest))}</div>
    </div>
  </div>
</section>`,

    section({
      id: 'articles', n: 2, eyebrow: 'Every article',
      title: 'The Inside Wealth <em>archive.</em>',
      intro: 'Filter by topic, or read from the top. Older articles reflect the tax rules and markets at the time they were written.',
      body: `<div class="chips" role="group" aria-label="Filter articles by topic">
  <button type="button" aria-pressed="true" data-topic="">All <span>${POSTS.length}</span></button>
  ${TOPICS.map((t) => `<button type="button" aria-pressed="false" data-topic="${esc(t)}">${t} <span>${count(t)}</span></button>`).join('\n  ')}
</div>
<p class="posts__count" id="postCount" aria-live="polite">${POSTS.length} articles</p>
<ol class="posts">${POSTS.map(row).join('')}</ol>`,
    }),

    section({
      n: 3, tone: 'stone', eyebrow: 'The 5-minute solution',
      title: 'Not sure yet? <em>Give it five minutes.</em>',
      body: `${quote('If you are still uncertain about working together, I have a simple solution that takes only five minutes. <em>Afterward you will know whether there is a strong foundation to continue our conversation.</em>', 'Sean Polley, Founder')}<div class="actions" style="justify-content:center">${btn('Start the assessment', 'https://myfiveminute.azurewebsites.net/quiz/SelectQuiz/seanpolley')}</div>`,
    }),

    section({
      n: 4, eyebrow: 'Assessments',
      title: 'Five-minute assessments, <em>by topic.</em>',
      intro: 'Each one takes about five minutes and shows where your planning stands today.',
      body: tiles([
        ['Wealth management', 'How complete is your overall financial picture?', `${QUIZ}wealthmanagement`, 'Start'],
        ['Retirement analysis', 'Are you on track to retire without running out of money?', `${QUIZ}pre-and-post-retirees`, 'Start'],
        ['Tax planning analysis', 'Where might your plan be paying more tax than it needs to?', `${QUIZ}taxes`, 'Start'],
        ['Estate plan', 'Are your wishes documented and your family protected?', `${QUIZ}estate-planning`, 'Start'],
        ['Business owners', 'How well does your plan account for your business?', `${QUIZ}smallbusinessowners`, 'Start'],
        ['Succession planning', 'Is your business ready for a transition or sale?', `${QUIZ}successionplanning`, 'Start'],
        ['Physicians', 'A check-up for the finances of a medical career.', `${QUIZ}doctors`, 'Start'],
        ['Attorneys', 'One clear view of practice and personal wealth.', `${QUIZ}attorneys`, 'Start'],
      ], { cols: 4 }),
    }),

    section({
      n: 5, tone: 'stone', eyebrow: 'Free ebook',
      title: 'Reinventing <em>retirement.</em>',
      body: `<div class="offset">${note('Get the free ebook', 'Protect your family, lifestyle and property. Live with the assurance of a predictable income. Grow your assets. Give generously to the people and causes that matter most to you.', link('Download Reinventing Retirement', 'https://polleywealth.reinventingretirementebook.com/'))}</div>`,
    }),

    section({
      n: 6, tone: 'dark', eyebrow: 'Watch',
      title: 'Planning topics, <em>on your schedule.</em>',
      body: tiles([
        ['Seminars On Call', 'Short video seminars on managed money, estate planning, taxes, retirement and more.', '/seminars-on-call', 'Browse seminars'],
        ['Polley Wealth on YouTube', 'Videos and commentary from the advisors.', 'https://www.youtube.com/@polleywealth', 'Watch'],
      ], { cols: 2 }),
    }),
  ].join('\n'),
};
};
