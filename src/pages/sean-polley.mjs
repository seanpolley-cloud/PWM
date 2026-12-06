import { hero, section, prose, cols, grid, bullets, split, facts, note, link, btn } from '../ui.mjs';
import { SITE } from '../site.mjs';

const CAL = 'https://findash.ai/book/polley-wealth-management';

export default () => ({
  slug: 'sean-polley',
  section: 'firm',
  title: 'Sean Polley, Founder and Private Wealth Manager',
  description: 'Sean Polley is the founder of Polley Wealth Management, a Chartered Wealth Manager who plans for high-net-worth families, successful professionals and business owners.',
  body: [
    hero({
      crumb: ['Firm', '/our-firm'],
      eyebrow: 'Founder',
      title: 'Sean Polley, <em>private wealth manager.</em>',
      lede: 'A Chartered Wealth Manager and Master Financial Coach who plans for high-net-worth families, successful professionals and business owners, and works closely with their attorneys and CPAs.',
      actions: btn('Schedule with Sean', CAL) + link(SITE.phone, `tel:${SITE.tel}`),
    }),

    section({
      body: split({
        image: '/img/sean.webp',
        alt: 'Sean Polley',
        portrait: true,
        eyebrow: '<b>I.</b> About Sean',
        title: 'One clear picture <em>of the whole financial life.</em>',
        body: [
          'Kenneth Sean Polley is an Orlando-based private wealth manager and the founder of Polley Wealth Management. He specializes in financial planning for high-net-worth families, successful professionals and business owners, so they can make informed decisions about their wealth.',
          'His work spans investment management, tax planning, retirement income, cash flow, risk management, estate planning, business interests and family goals, brought together in one wealth management strategy. When clients need legal or tax guidance, Sean works closely with their attorneys, CPAs and other professional advisors.',
          'The aim is not simply to manage a portfolio. It is to give clients a complete financial picture, help them understand the trade-offs behind each decision and avoid costly gaps, so their wealth supports the life they want to live.',
        ],
      }),
    }),

    section({
      tone: 'stone',
      body: facts([
        ['Designation', 'Chartered Wealth Manager'],
        ['Training', 'Financial Coach Master Training, Ramsey Solutions'],
        ['Certification', 'Kingdom Advisor, Indiana Wesleyan University'],
        ['Education', 'University of Florida, National Dean’s List in Finance'],
      ]),
    }),

    section({
      n: 2, eyebrow: 'What Sean does',
      title: 'Decisions that grow more complex <em>as wealth grows.</em>',
      intro: 'Sean helps clients navigate the financial decisions that arise as their wealth, family responsibilities and business interests expand. Effective wealth management, he believes, should not be limited to products or isolated investment choices. It should bring goals, cash flow, taxes, risk, the estate plan, business interests and the portfolio into one disciplined strategy.',
      body: bullets([
        'Investment strategy and portfolio management',
        'Retirement income and cash-flow planning',
        'Tax-aware wealth planning coordinated with tax professionals',
        'Estate and wealth-transfer planning with legal counsel',
        'Risk management and asset protection coordination',
        'Business succession and exit planning',
        'Planning for privately held businesses and professional practices',
        'Family wealth education and planning across generations',
      ]),
    }),

    section({
      n: 3, tone: 'dark', eyebrow: 'Who he serves',
      title: 'For financial lives that have <em>outgrown fragmented advice.</em>',
      body: cols(
        'Sean works with high-net-worth families, successful professionals and business owners. Many hold multiple investment accounts, real estate, business interests, insurance policies, retirement plans, trusts and professional advisors. Sean brings those separate pieces together so every decision supports the larger goals.',
        'His clients often include physicians, dentists, attorneys, professional athletes, business owners and families preparing for retirement, a business sale or the transfer of wealth to the next generation.'
      ),
    }),

    section({
      n: 4, eyebrow: 'Experience',
      title: 'Institutional experience, <em>personal accountability.</em>',
      body: prose([
        'Before founding Polley Wealth Management, Sean worked within the wealth management divisions of J.P. Morgan, Charles Schwab and Fidelity Investments. There he saw the research, investment management systems, risk controls and service standards of some of the largest financial institutions in the country.',
        'He founded Polley Wealth Management to combine that institutional experience with personal advice, accountability and lasting client relationships.',
      ]),
    }),

    section({
      n: 5, tone: 'stone', eyebrow: 'Recognition',
      title: 'Recognized in <em>the Orlando financial community.</em>',
      intro: 'These honors reflect Sean’s work with high-net-worth families and business owners throughout Orlando and Central Florida.',
      body: grid([
        ['Top Wealth Managers, Orlando'],
        ['Best Financial Advisors in Orlando'],
        ['Best of Orlando, Financial Consultant'],
        ['Orlando Business Journal Forty Under 40 nominee'],
      ], { cols: 2 }),
    }),

    section({
      n: 6, eyebrow: 'Commentary',
      title: 'Complex financial issues, <em>made practical.</em>',
      intro: 'Sean’s views on financial planning and investment management have appeared in national and local media. His commentary aims to make complex issues clear and actionable for investors, families and business owners.',
      body: bullets(['MarketWatch', 'Reuters', 'New York Post', 'Yahoo Finance', 'WESH 2', 'MSN'], { split: true }),
    }),

    section({
      n: 7, tone: 'dark', eyebrow: 'Community and family',
      title: 'Rooted in <em>Central Florida.</em>',
      body: cols(
        ['Born and raised in Winter Park, Florida, Sean has deep personal and professional ties to Central Florida and understands the opportunities and challenges facing families, professionals and privately held businesses in the Orlando area.',
          'He is a member of Crossroads Impact Church in Windermere, where his faith shapes his commitment to stewardship, service, personal responsibility and respect for every client.'],
        ['Sean is married to his wife, Krisztina, and they have a son, Keaton. Being a husband and father adds a personal dimension to his work with families. Financial decisions affect more than account values. They shape security, opportunity, family relationships and legacy.',
          'He is an active member of the University of Florida Advisor Network and the National Association of Christian Financial Consultants.']
      ),
    }),

    section({
      n: 8, eyebrow: 'Work with Sean',
      title: 'A single point of coordination <em>for your financial life.</em>',
      intro: 'Sean helps clients evaluate opportunities, understand trade-offs, manage risk and make decisions with confidence. Every strategy starts with the client’s goals and connects the parts of a financial life that need to work together.',
      body: `<div class="grid grid--2">${note('Prospective clients', 'Book an introduction call to see whether there is a strong fit.', link('Book an introduction', 'https://www.findash.ai/book/discovery'))}${note('Current clients', 'Schedule a client meeting, or sign in to your accounts.', link('Schedule a meeting', 'https://www.findash.ai/book/client-meetings') + link('Client portals', '/client-portals'))}</div>`,
    }),
  ].join('\n'),
  cta: { title: 'Begin a conversation <em>with Sean Polley.</em>', primary: ['Schedule with Sean', CAL], secondary: [SITE.phone, `tel:${SITE.tel}`] },
});
