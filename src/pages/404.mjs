import { btn, link } from '../ui.mjs';
import { SITE } from '../site.mjs';

export default () => ({
  slug: '404',
  title: 'Page not found',
  description: 'The page you were looking for could not be found.',
  cta: false,
  body: `<section class="phero lost"><div class="wrap">
  <p class="eyebrow rise">Page not found</p>
  <div class="phero__grid">
    <h1 class="rise" style="--d:.1s">This page has <em>moved or no longer exists.</em></h1>
    <div class="phero__side rise" style="--d:.25s"><p class="phero__lede">The site has a new structure. Start from the homepage, or call the office at ${SITE.phone}.</p><div class="phero__actions">${btn('Go to the homepage', '/')}${link('Contact the firm', '/contact')}</div></div>
  </div>
</div></section>`,
});
