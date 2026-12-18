import { hero, section, cols, ledger, grid, tiles, index, quote, link, btn } from '../ui.mjs';
import { SITE } from '../site.mjs';

export default () => ({
  slug: 'business-owners',
  section: 'clients',
  title: 'Wealth Management for Business Owners',
  description: 'Succession, asset protection and tax planning for business owners, coordinated by an independent fiduciary wealth manager in Orlando.',
  body: [
    hero({
      crumb: ['Clients', '/#clients'],
      eyebrow: 'Business owners',
      title: 'You’ve built something <em>extraordinary.</em>',
      lede: 'Succession, asset protection and tax planning to protect what you’ve achieved, and to turn the success of the business into wealth that lasts for your family.',
      actions: btn('Schedule a conversation', '/contact') + link('Book a call', SITE.book),
    }),

    section({
      n: 1, eyebrow: 'The partnership',
      title: 'More than <em>generic investment advice.</em>',
      body: cols(
        ['You’ve created jobs, served customers and built wealth through vision and hard work. The next task is to protect what you’ve achieved and put it to work for the decades ahead.',
          'We plan for owners who expect more than a model portfolio. The business and your personal wealth are treated as one picture, because every decision in one shapes the other.'],
        ['Portfolios and growth plans are built around your business cycles, your cash flow patterns and your long-term objectives.',
          'Asset protection, tax planning and succession planning run through all of it, so the wealth you build is preserved and your legacy is secure.']
      ),
    }),

    section({
      n: 2, tone: 'dark', eyebrow: 'What we coordinate',
      title: 'Five disciplines, <em>one plan for the owner.</em>',
      body: ledger([
        ['Strategic growth planning', 'Turn business success into lasting financial security, with investment portfolios and growth plans that fit how your business actually earns and spends.'],
        ['Asset protection', 'Safeguard the business, your personal wealth and your family’s future from lawsuits, creditors and economic downturns, with the legal safeguards to match.'],
        ['Tax planning', 'Reduce your tax burden legally and ethically through business expense planning, retirement plan design, estate planning and the timing of major decisions.'],
        ['Business succession', 'Whether you sell, pass the business to family or transition to key employees, we help you receive full value for your life’s work while protecting your family’s future.'],
        ['Shareholder alignment', 'Align incentives among partners and shareholders so everyone understands their role in building company value, and each owner’s interests are protected.'],
      ]),
    }),

    section({
      n: 3, eyebrow: 'Succession',
      title: 'Three ways to hand it on. <em>One goal: full value.</em>',
      intro: 'Succession is a decision that takes shape years before the date arrives. The earlier it begins, the more of the tax picture and the structure of the transition you can still shape.',
      body: grid([
        ['A sale', 'Preparing the business, its value and your personal finances for an outside buyer, with the tax consequences planned before terms are agreed.'],
        ['A family transfer', 'Moving ownership to the next generation in a way that is fair to every child, whether or not they work in the business.'],
        ['Key employees', 'Transitioning to the people who helped build the company, with funding and timing that work for both sides.'],
      ]),
    }),

    section({
      tone: 'stone',
      body: quote('Your business may be your largest asset. <em>It should not be managed apart from the rest of your wealth.</em>'),
    }),

    section({
      n: 4, eyebrow: 'Five minutes',
      title: 'Get your <em>Business Owner LifeScore.</em>',
      intro: 'Two short assessments show where you stand today and whether there is a strong foundation for a conversation.',
      body: tiles([
        ['Business owner assessment', 'Wealth, tax and protection questions for owners of small and mid-sized businesses.', 'https://myfiveminute.azurewebsites.net/quiz/selected/seanpolley/?q=smallbusinessowners', 'Take the assessment'],
        ['Succession planning assessment', 'How ready the business and your family are for the day you step away.', 'https://myfiveminute.azurewebsites.net/quiz/selected/seanpolley/?q=successionplanning', 'Take the assessment'],
      ], { cols: 2 }),
    }),

    section({
      n: 5, tone: 'stone', eyebrow: 'Explore',
      title: 'Services owners <em>often draw on.</em>',
      body: index([
        ['Polley Family Office', '/polley-family-office'],
        ['Private Client', '/private-client'],
        ['Portfolio Management', '/portfolio-management'],
        ['Private Banking', '/private-banking'],
        ['Physicians', '/physicians'],
        ['Attorneys', '/attorneys'],
      ]),
    }),
  ].join('\n'),
  cta: { secondary: ['Book a call online', SITE.book] },
});
