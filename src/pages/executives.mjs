import { hero, section, cols, ledger, grid, bullets, note, index, link, btn } from '../ui.mjs';
import { SITE } from '../site.mjs';

export default () => ({
  slug: 'executives',
  section: 'clients',
  noindex: true, // hidden for now: not linked anywhere and kept out of search
  title: 'Wealth Management for Executives',
  description: 'Executive wealth management from Polley Wealth Management in Orlando: equity compensation, stock options, tax, estate and retirement planning for corporate leaders.',
  body: [
    hero({
      crumb: ['Clients', '/#clients'],
      eyebrow: 'Executives',
      title: 'You lead with strategy. <em>Your wealth deserves the same.</em>',
      lede: 'For corporate leaders, C-suite executives and senior professionals whose compensation, equity and obligations have outgrown a simple portfolio.',
      actions: btn('Schedule a conversation', '/contact') + link('Book a call', SITE.book),
    }),

    section({
      n: 1, eyebrow: 'Executive careers',
      title: 'Compensation that is <em>complex by design.</em>',
      body: cols(
        ['Salary is often the smallest part of an executive’s pay. Bonuses, restricted stock, options, performance shares and deferred compensation each carry their own timing, tax treatment and risk.',
          'Those decisions arrive on the company’s schedule, not yours, and they rarely wait for a quiet week.'],
        ['We build a strategy around your compensation, your equity and your long-term goals, so that each vesting date, exercise window and election is a planned decision rather than a rushed one.',
          'The aim is simple: live well today while securing your family’s tomorrow.']
      ),
    }),

    section({
      n: 2, tone: 'dark', eyebrow: 'How we work',
      title: 'Design, delegate, <em>coordinate, simplify.</em>',
      body: ledger([
        ['Design your financial future', 'A wealth strategy that reflects your executive compensation, stock options and long-term vision, with investment portfolios and tax-aware strategies built around them.'],
        ['Delegate with confidence', 'Our team handles the detail of executive planning, from equity compensation to estate planning, so your attention stays on leading the company.'],
        ['Coordinate your advisors', 'We work as the central point between your CPA, estate attorney and other advisors, so the advice you receive fits together instead of competing.'],
        ['Simplify the picture', 'Investments consolidated, reporting streamlined and progress shown clearly in one place, giving you back time for what matters most.'],
      ]),
    }),

    section({
      n: 3, tone: 'stone', eyebrow: 'Specialized services',
      title: 'Planning for <em>executive success.</em>',
      body: bullets(['Executive compensation planning', 'Stock option strategies', 'Tax planning', 'Estate planning', 'Retirement planning', 'Risk management', 'Investment management', 'Legacy and wealth transfer']),
    }),

    section({
      n: 4, eyebrow: 'Why executives choose us',
      title: 'Executive-level decisions <em>need executive-level planning.</em>',
      body: grid([
        ['Independent and fiduciary', 'As a registered investment adviser we have no proprietary products to place. Our obligation runs to you.'],
        ['Built around your pay', 'Bonuses, stock options and deferred compensation are planned together with your taxes, estate and retirement, not one at a time.'],
        ['One coordinated team', 'Investments, taxes, insurance, estate planning and retirement income handled together, with your other advisors at the table.'],
      ]),
    }),

    section({
      n: 5, tone: 'stone',
      body: `<div class="offset">${note('Ready to take the next step?', 'Start with a confidential conversation, or take a five-minute assessment to see where your planning stands today.', btn('Book a call', SITE.book) + link('Take the 5-minute assessment', 'https://myfiveminute.azurewebsites.net/quiz/selected/seanpolley/?q=wealthmanagement'))}</div>`,
    }),

    section({
      eyebrow: 'Explore',
      title: 'Related <em>pages.</em>',
      body: index([
        ['Private Client', '/private-client'],
        ['Portfolio Management', '/portfolio-management'],
        ['Polley Family Office', '/polley-family-office'],
        ['Business Owners', '/business-owners'],
        ['Physicians', '/physicians'],
        ['Attorneys', '/attorneys'],
      ]),
    }),
  ].join('\n'),
  cta: { title: 'Your success deserves <em>a strategy worthy of it.</em>', text: 'Schedule a confidential consultation by phone or video.', secondary: ['Book a call online', SITE.book] },
});
