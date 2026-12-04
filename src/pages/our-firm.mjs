import { hero, section, prose, cols, grid, bullets, ledger, tiles, note, link, btn, quote } from '../ui.mjs';
import { SITE } from '../site.mjs';

export default {
  slug: 'our-firm',
  section: 'firm',
  title: 'Our Firm',
  description: 'Polley Wealth Management is an independent, fiduciary private wealth management firm serving professionals, business owners and families from Orlando.',
  body: [
    hero({
      eyebrow: 'Our Firm',
      title: 'Independent. Fiduciary. <em>Uncompromisingly client-first.</em>',
      lede: 'Private wealth management, financial planning and Virtual Family Office services for successful professionals, business owners and high-net-worth families, in Orlando and beyond.',
      actions: btn('Schedule a conversation', '/contact') + link('Our planning process', '/planning-process'),
      image: '/img/salon.webp',
      alt: 'A light-filled private office looking out onto live oaks',
    }),

    section({
      n: 1, eyebrow: 'Three decades',
      title: 'Thirty years of <em>trusted fiduciary advice.</em>',
      body: cols(
        ['For over 30 years, our advisors have helped clients grow, preserve and transfer wealth through sound, professional and unbiased guidance. From retirement income and tax planning to risk management and investment management, the approach is life-focused and long-term.',
          'We work alongside your attorneys, CPAs and business advisors to deliver one integrated strategy built around your goals.'],
        ['The firm has been named Best of Orlando for Financial Consultant, Top Wealth Manager in Orlando and Best Financial Advisors in Orlando. The recognition matters less than what earns it: integrity, transparency and personal service.',
          'Our philosophy is simple. Make wealth management easier to understand and more effective to put into practice, with clear strategies and transparent recommendations that support informed decisions.']
      ),
    }),

    section({
      n: 2, tone: 'dark', eyebrow: 'The standard',
      title: 'Expertise <em>without conflicts.</em>',
      intro: 'As fiduciaries, we are legally and ethically bound to act in your best interest. We take no commissions, sell no proprietary products and answer to no bank, fund company or insurer. Not every advisor is held to this standard.',
      body: grid([
        ['The fiduciary standard', 'Advice must be in your best interest, with conflicts disclosed and costs made clear. This is the standard every Polley Wealth Management advisor works under.'],
        ['The suitability standard', 'An investment only has to be “suitable.” Advisors working under it are not obliged to disclose conflicts of interest, high fees or better alternatives.'],
      ], { cols: 2, numbered: false }),
    }),

    section({
      n: 3, eyebrow: 'What we do',
      title: 'Institution-grade strategies, <em>with personal service.</em>',
      intro: 'We bring the tax-efficient strategies usually reserved for ultra-high-net-worth families within reach through our Virtual Family Office framework.',
      body: bullets([
        'Comprehensive wealth and investment management',
        'Tax planning and mitigation strategies',
        'Business succession and exit planning',
        'Retirement income design and cash flow',
        'Risk management and asset protection',
        'Legacy and estate planning',
        'Coordination with your legal and tax professionals',
      ]),
    }),

    section({
      tone: 'stone', body: quote('We don’t just manage your investments. <em>We steward your entire financial life.</em>', 'Polley Wealth Management'),
    }),

    section({
      n: 4, eyebrow: 'The value of advice',
      title: 'What a good advisor <em>adds beyond the portfolio.</em>',
      intro: ['A skilled wealth manager brings clarity, discipline and focus, and helps you make confident decisions when emotion or uncertainty could knock the plan off course. It also gives you back your time, for family, health, work and the life you are building.',
        'Research consistently finds that people who work with an advisor over time save more and feel more confident about reaching their goals and their retirement income needs.'],
      body: ledger([
        ['Organization', 'We bring order to your financial life, from investments, insurance, estate and taxes down to household cash flow.'],
        ['Accountability', 'We help you prioritize, show you the steps to take and review your progress so commitments turn into results.'],
        ['Objectivity', 'An outside view keeps emotion out of important decisions. We do the research, and we manage and disclose our own potential conflicts.'],
        ['Proactivity', 'We look ahead to the transitions coming in your life and build the plan to meet them before they arrive.'],
        ['Education', 'We explain the options and the risks of each, so you understand every decision you make.'],
        ['Partnership', 'We work with you, not just for you, and we are transparent about our own costs and compensation.'],
      ]),
    }),

    section({
      n: 5, tone: 'stone', eyebrow: 'In the news',
      title: 'Our advisors <em>in the press.</em>',
      intro: 'A sample of recent quotes and appearances by Sean Polley.',
      body: tiles([
        ['10 Financial Advisors to Watch in 2024', 'MSN Money', 'https://www.msn.com/en-us/money/markets/10-financial-advisors-to-watch-in-2024/ar-BB1hnhsL', 'Read'],
        ['The Value of Hiring a Fiduciary Financial Advisor', 'Wealthtender', 'https://wealthtender.com/showcase/value-of-hiring-a-fiduciary-advisor-polley/', 'Read'],
        ['More young people getting into stocks, investing stimulus funds', 'WESH 2 News', 'https://www.wesh.com/article/more-young-people-stocks-investing-stimulus-funds/35868167', 'Read'],
      ]) + `<div class="actions">${link('Meet Sean Polley', '/sean-polley')}${link('Meet Greg Kite', '/greg-kite')}</div>`,
    }),

    section({
      body: note('Not sure yet? Take five minutes.', 'Answer a short set of questions and you will know whether there is a strong foundation for a conversation with us.', link('Take the 5-minute assessment', 'https://myfiveminute.azurewebsites.net/quiz/selected/seanpolley/?q=wealthmanagement')),
    }),
  ].join('\n'),
  cta: { primary: ['Schedule a conversation', '/contact'], secondary: ['Book an introduction online', SITE.book] },
};
