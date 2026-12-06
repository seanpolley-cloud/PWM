import { hero, section, form, details, note, link, btn } from '../ui.mjs';
import { SITE } from '../site.mjs';

export default () => ({
  slug: 'contact',
  title: 'Contact',
  description: 'Contact Polley Wealth Management in downtown Orlando. Book an introduction call, schedule with an advisor or send us a note.',
  cta: false,
  body: [
    hero({
      eyebrow: 'Contact',
      title: 'Begin with <em>a conversation.</em>',
      lede: 'Talk with an advisor by phone or video, whichever suits you. Tell us a little about yourself, or book a time directly.',
      actions: btn('Book a time online', SITE.book) + link(SITE.phone, `tel:${SITE.tel}`),
    }),

    section({
      body: `<div class="contact__grid" style="align-items:start">
  ${form({ full: true, label: 'Send' })}
  <div class="stack" style="gap:24px">
    ${note('Book a time online', 'Choose a time for an introduction call by phone or video.', btn('Book a time online', SITE.book))}
    ${note('Speak with an advisor', 'Schedule directly with Sean Polley or Greg Kite.', link('Sean Polley', 'https://findash.ai/book/polley-wealth-management') + link('Greg Kite', 'https://calendly.com/greg-kite'))}
    ${note('Current clients', 'Sign in to your accounts and financial dashboard.', link('Client portals', '/client-portals'))}
  </div>
</div>`,
    }),

    section({
      tone: 'dark', eyebrow: 'Visit',
      title: '250 N. Orange Ave., <em>downtown Orlando.</em>',
      body: `<div class="offset">${details()}</div>`,
    }),
  ].join('\n'),
});
