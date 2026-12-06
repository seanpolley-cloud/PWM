import { hero, section, cols, split, ledger, grid, note, index, link, btn } from '../ui.mjs';
import { SITE } from '../site.mjs';

export default () => ({
  slug: 'professional-athletes',
  section: 'clients',
  title: 'Wealth Management for Professional Athletes',
  description: 'Financial planning, investment management and risk protection for professional athletes, from an independent fiduciary firm in Orlando.',
  body: [
    hero({
      crumb: ['Clients', '/#clients'],
      eyebrow: 'Professional athletes',
      title: 'Your career has a clock. <em>Your wealth strategy should outlast it.</em>',
      lede: 'A playing career may span only a few years. The financial legacy it creates should last a lifetime.',
      actions: btn('Schedule a conversation', '/contact') + link('Meet Greg Kite', '/greg-kite'),
    }),

    section({
      n: 1, eyebrow: 'The window',
      title: 'Time is <em>your biggest opponent.</em>',
      body: cols(
        ['Many wealth managers treat athletes like any other high-net-worth client. The difference is the clock. Most professional careers last a handful of years, and even the longest rarely pass a decade.',
          'That compressed earning window means every financial decision counts.'],
        ['We understand the pressures that come with it: sudden wealth, career uncertainty and the need to build lasting wealth quickly.',
          'Our work is to make sure the money earned in the playing years supports you and your family long after them.']
      ),
    }),

    section({
      n: 2, tone: 'stone', eyebrow: 'An advisor who has lived it',
      body: split({
        image: '/img/greg.webp', alt: 'Greg Kite', portrait: true,
        eyebrow: 'Senior Wealth Advisor',
        title: 'Greg Kite <em>knows the game.</em>',
        body: ['Greg’s NBA career began with the Boston Celtics, included championships in 1984 and 1986, and finished with the Orlando Magic.',
          'He has spent over 15 years since in wealth management, and understands first-hand what it takes to plan for life after the final season.',
          link('Meet Greg', '/greg-kite')],
      }),
    }),

    section({
      n: 3, tone: 'dark', eyebrow: 'What we coordinate',
      title: 'Playing-years income, <em>turned into lifetime wealth.</em>',
      body: ledger([
        ['Strategic financial planning', 'Budgeting, tax planning and career transition planning tailored to how and when athletes are paid.'],
        ['Investment management', 'Portfolios designed for a compressed earning window, accounting for signing bonuses, performance incentives and the income you will need after retirement.'],
        ['Risk protection', 'Disability insurance, career-ending injury coverage and family protection that go beyond standard policies, built around the physical risks of the job.'],
        ['Wealth preservation and tax', 'Multi-state tax planning, endorsement deal structuring and strategies to protect what you have earned.'],
        ['Post-career business and retirement', 'From franchises to real estate, help identifying and funding opportunities that sustain your lifestyle after your playing days.'],
      ]),
    }),

    section({
      n: 4, eyebrow: 'What we plan around',
      title: 'Three pressures <em>most advisors overlook.</em>',
      body: grid([
        ['Sudden wealth', 'Large sums arrive quickly, often before there is a plan, a team or a budget in place to receive them.'],
        ['Career uncertainty', 'Injury, contracts and selection can change income overnight. The plan has to hold up when the season does not.'],
        ['A compressed window', 'Wealth that most careers build over forty years has to be built in a fraction of that time.'],
      ], { numbered: false }),
    }),

    section({
      n: 5, tone: 'stone',
      body: note('Five minutes to a clearer picture.', 'Answer a short set of questions and you will know whether there is a strong foundation for a conversation with us.', link('Take the assessment', 'https://myfiveminute.azurewebsites.net/quiz/selected/seanpolley/?q=wealthmanagement') + link('Book a call', SITE.book)),
    }),

    section({
      eyebrow: 'Explore',
      title: 'Related <em>pages.</em>',
      body: index([
        ['Greg Kite', '/greg-kite'],
        ['Portfolio Management', '/portfolio-management'],
        ['Private Client', '/private-client'],
        ['Business Owners', '/business-owners'],
        ['Physicians', '/physicians'],
        ['Attorneys', '/attorneys'],
      ]),
    }),
  ].join('\n'),
  cta: { secondary: ['Book a call online', SITE.book] },
});
