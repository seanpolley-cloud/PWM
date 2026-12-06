import { hero, section, tiles, note, link, btn } from '../ui.mjs';
import { SITE } from '../site.mjs';

const S = (t) => `https://polleywealth.seminarsoncall.com/seminar/${t}`;

export default () => ({
  slug: 'seminars-on-call',
  section: 'insights',
  title: 'Seminars On Call',
  description: 'Short on-demand seminars from Polley Wealth Management on managed money, estate planning, taxes, retirement income, life insurance and more.',
  body: [
    hero({
      eyebrow: 'Seminars On Call',
      title: 'Planning seminars, <em>on your schedule.</em>',
      lede: 'Short videos on the topics that shape a financial life. Watch whenever it suits you, then bring your questions to a conversation with an advisor.',
      actions: btn('Schedule a conversation', '/contact') + link('Book a time online', SITE.book),
    }),

    section({
      n: 1, tone: 'stone', eyebrow: 'Watch now',
      title: 'Nine seminars, <em>a few minutes each.</em>',
      body: tiles([
        ['Managed Money', 'How professional investment management works.', S('managed-money'), 'Watch'],
        ['Estate Planning', 'Wills, trusts and passing wealth on with intention.', S('estate-planning'), 'Watch'],
        ['Charitable Giving', 'Ways to give that serve both your causes and your plan.', S('charitable-giving'), 'Watch'],
        ['Tax Reduction', 'Strategies for keeping more of what you earn.', S('tax-reduction'), 'Watch'],
        ['Retirement Planning', 'Preparing for the years after work.', S('retirement-planning'), 'Watch'],
        ['Guaranteed Income for Life', 'Building income you cannot outlive.', S('guaranteed-income-for-life'), 'Watch'],
        ['Tax-Free Retirement', 'Approaches to tax-free income in retirement.', S('tax-free-retirement'), 'Watch'],
        ['Life Insurance', 'The role of insurance in protecting a family.', S('life-insurance'), 'Watch'],
        ['Second Opinion', 'A fresh look at your current plan and portfolio.', S('second-opinion'), 'Watch'],
      ]),
    }),

    section({
      body: note('Have a question after watching?', 'Talk it through with an advisor by phone or video, whichever suits you.', btn('Schedule a conversation', '/contact') + link('Read the FAQs', '/faqs')),
    }),
  ].join('\n'),
  cta: false,
});
