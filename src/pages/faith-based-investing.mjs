import { hero, section, cols, quote, grid, btn, link } from '../ui.mjs';
import { SITE } from '../site.mjs';

export default () => ({
  slug: 'faith-based-investing',
  section: 'services',
  title: 'Faith-Based Investing',
  description: 'Biblically responsible investing from Polley Wealth Management: portfolios that screen out companies undermining traditional Christian values.',
  body: [
    hero({
      crumb: ['Services', '/#services'],
      eyebrow: 'Faith-Based Investing',
      title: 'Your values shape how you live. <em>They can shape how you invest.</em>',
      lede: 'Faith-based investing is a conviction-driven approach to biblically responsible investing, built to honor moral principles and keep your portfolio aligned with what you believe.',
      actions: btn('Schedule a conversation', '/contact') + link('Book a time online', SITE.book),
    }),

    section({
      n: 1, eyebrow: 'The approach',
      title: 'Portfolios that reflect <em>what you believe.</em>',
      body: cols(
        ['You may not have realized you can hold investment portfolios that align with your beliefs and values. Polley Wealth Management specializes in biblically responsible investing.',
          'We construct and manage strategies that carefully screen out companies undermining traditional Christian values.'],
        ['The aim is to help you be a good steward of all that He entrusts to you, while advancing the Kingdom through investing that is aligned with your values.',
          'Make an eternal impact with every investment.']
      ),
    }),

    section({
      tone: 'dark',
      body: quote('Be fruitful, and multiply, and replenish the earth.', 'Genesis 1:28'),
    }),

    section({
      n: 2, tone: 'stone', eyebrow: 'What it means',
      title: 'Conviction, <em>carried through the portfolio.</em>',
      body: grid([
        ['Biblically responsible', 'An investment approach grounded in faith, applied with the same discipline as the rest of your wealth strategy.'],
        ['Carefully screened', 'Strategies are built to exclude companies whose practices undermine traditional Christian values.'],
        ['Good stewardship', 'Managing what you have been entrusted with in a way that honors your principles, now and for the generations that follow.'],
      ]),
    }),
  ].join('\n'),
  cta: { title: 'Ready to align your portfolio <em>with faith-based principles?</em>', text: 'Talk with an advisor by phone or video, whichever suits you.', secondary: ['Book a time online', SITE.book] },
});
