import { hero, section, cols, grid, ledger, bullets, facts, faq, note, link, btn, prose } from '../ui.mjs';
import { SITE } from '../site.mjs';

export default () => ({
  slug: 'portfolio-management',
  section: 'services',
  title: 'Portfolio Management',
  description: 'Discretionary, fiduciary investment management for high-net-worth families, built around when your money will be needed and held at an independent custodian.',
  body: [
    hero({
      eyebrow: 'Services · Portfolio Management',
      title: 'Investment management <em>for high-net-worth families.</em>',
      lede: 'Discretionary portfolios built around when your money will be needed, managed under a fiduciary standard for one disclosed, asset-based fee, with your assets held at Charles Schwab, Fidelity or Altruist.',
      actions: btn('Request a portfolio review', '/contact') + link('See the fee schedule', '#fees'),
    }),

    section({
      n: 1, eyebrow: 'Where we start',
      title: 'Every dollar a purpose, <em>every holding a reason.</em>',
      body: cols(
        ['Families usually reach us holding accounts opened at different times, for different reasons, with different people. Over the years those pieces stop working together.',
          'Cash sits idle in one place while another account takes risk it doesn’t need. Taxes get paid that a little coordination would have deferred.'],
        ['Our work starts by giving every dollar a purpose and every holding a reason to be there, so you always know what you own and why.',
          'We serve high-net-worth families, successful professionals and business owners across the United States from our office in Orlando.']
      ),
    }),

    section({
      n: 2, tone: 'dark', eyebrow: 'Institutional grade',
      title: 'The discipline of an endowment, <em>adapted for a family.</em>',
      intro: 'Institutional-grade management is the construction discipline endowments and family offices apply to their capital. Here it shows up in four ways.',
      body: grid([
        ['A written investment process', 'Every allocation decision follows a defined framework, so the day’s market commentary never gets a vote.'],
        ['A broad opportunity set', 'Your portfolio can draw on asset classes that many retail advisory accounts leave out entirely.'],
        ['Vetted outside managers', 'We research managers before we hire them and keep watching for as long as they stay.'],
        ['Independent custody', 'A third-party custodian holds your assets and produces your records, so you can verify everything yourself.'],
      ], { cols: 2 }) + `<p class="disclaimer">Access to private markets and certain alternative strategies is limited to investors who qualify as accredited investors or qualified purchasers under federal securities law.</p>`,
    }),

    section({
      n: 3, eyebrow: 'How we invest',
      title: 'It starts with <em>your spending timeline.</em>',
      intro: 'When you will need a dollar has more influence on long-term results than which security happens to hold it.',
      body: ledger([
        ['Time horizon', ['Money you expect to spend within three years stays out of stocks, so a market decline can’t force us to sell equities to meet a known obligation.', 'Capital with a twenty-year horizon can pursue more growth. Time gives volatility room to work in your favor.']],
        ['Diversification', 'Holdings that respond differently to the same conditions give us something to rebalance across a full cycle, and those opportunities compound over decades.'],
        ['Costs and taxes', 'Future returns are uncertain. Fees and tax drag are certain, and whatever we save there stays in your account.'],
        ['Risk', ['We define risk as the chance that your money fails to do the job it was given. Standard deviation matters only to the extent it threatens that job.', 'We size positions so no single holding can derail your plan, reduce concentrated stock on a set schedule, keep enough liquidity that illiquid holdings don’t force your hand and weigh the cost of any downside protection against the exposure it covers.']],
      ]),
    }),

    section({
      n: 4, tone: 'stone', eyebrow: 'Vehicles',
      title: 'The vehicle is <em>its own decision.</em>',
      intro: 'It is separate from the allocation, and it shapes what you pay and what you owe in taxes.',
      body: grid([
        ['Separately managed accounts', 'Held in your name, so you own the underlying securities. That allows tax-loss harvesting one security at a time and lets you exclude specific companies or industries.'],
        ['Individual bonds', 'Defined maturity dates and fixed cash flows, especially useful when a known future expense needs funding.'],
        ['Mutual funds and ETFs', 'Used when an asset class is accessible and cost-effective in that format.'],
        ['Private placements', 'Reserved for allocations unavailable with daily liquidity. We review the subscription documents, capital call schedule and lockup terms with you before you commit a dollar.'],
      ], { cols: 2 }),
    }),

    section({
      n: 5, eyebrow: 'Outside managers',
      title: 'Hired with care, <em>watched for as long as they stay.</em>',
      intro: 'Before we hire an outside manager, we examine:',
      body: bullets([
        'Results across complete market cycles',
        'Stability and tenure of the people running the strategy',
        'Total fees, including underlying expenses',
        'Tax characteristics of the mandate',
        'Capacity limits',
        'How the strategy is likely to behave alongside what you already own',
      ]) + prose('A change in portfolio managers, drift from the stated mandate, an unexpected shift in risk or a fee increase triggers a fresh review. If the reasons we hired a manager no longer hold, we replace them.').replace('class="prose"', 'class="prose" style="margin-top:34px"'),
    }),

    section({
      n: 6, tone: 'dark', eyebrow: 'Rebalancing and tax',
      title: 'Taxes managed all year, <em>not discovered in April.</em>',
      body: cols(
        ['Rebalancing follows tolerance bands set for each asset class. When one drifts past its limit, we bring the portfolio back toward target by the least costly path: new contributions and dividends go to underweight positions first, then trades in tax-deferred accounts before taxable ones.',
          'We decide where each holding should live among your taxable, IRA and Roth accounts before the first purchase, based on how it is taxed and how much growth we expect from it.'],
        ['Losses are harvested whenever opportunities appear, and we track wash sale rules across every account in your household. Separately managed accounts allow harvesting even in a year when the index finishes higher.',
          'Realized gains are budgeted before year-end. For concentrated employer stock, we build an unwinding schedule around your tax exposure and trading windows, coordinated with your CPA.']
      ),
    }),

    section({
      n: 7, eyebrow: 'Custody and reporting',
      title: 'Your assets stay <em>in your name.</em>',
      body: cols(
        ['Charles Schwab, Fidelity or Altruist holds your assets as independent custodian. The custodian safeguards your securities, processes every transaction and sends your statements directly to you.',
          'Polley Wealth Management has trading authority on your accounts and bills the disclosed advisory fee. You can verify each transaction with an institution our firm does not control, and you keep direct access to your accounts at all times.'],
        ['We review your portfolio on an ongoing basis and make adjustments when appropriate. In review meetings we walk through your allocation, explain any manager changes and bring recommendations for you to weigh.',
          'Investment management is one part of a coordinated strategy that brings together your cash flow, taxes, estate plan, business interests and family goals, worked out alongside your CPA and attorney.']
      ),
    }),

    section({
      n: 8, tone: 'stone', id: 'fees', eyebrow: 'Fees',
      title: 'One advisory fee, <em>disclosed in writing.</em>',
      intro: 'You pay one fee, calculated as a percentage of assets under management, disclosed before your account opens and deducted directly from your account. There are no transaction-based commissions within the advisory relationship, and the expenses of any underlying funds or managers are itemized separately.',
      body: facts([
        ['First $250,000', '1.25%'],
        ['$250,000 to $2,000,000', '1.00%'],
        ['$2,000,000 to $5,000,000', '0.90%'],
        ['$5,000,000 to $10,000,000', '0.75%'],
        ['$10,000,000 and above', '0.65%'],
      ]) + `<p class="disclaimer">Fees are charged in advance or in arrears on a quarterly or monthly basis, meaning that investment advisory fees are charged at the beginning of the quarter or month. Fees for the initial quarter or month will be prorated based upon the number of calendar days in the calendar quarter or month that the advisory agreement is in effect.</p>`,
    }),

    section({
      n: 9, eyebrow: 'Questions',
      title: 'Frequently <em>asked.</em>',
      body: faq([
        ['Is Polley Wealth Management a fiduciary?', 'Yes. Polley Wealth Management is a registered investment adviser, and we manage client portfolios under a fiduciary standard.'],
        ['Where are you located?', 'Our office is at 250 N. Orange Ave., Suite 1116, Orlando, FL 32801. We serve clients throughout the United States.'],
        ['Who holds my money if I work with you?', 'Charles Schwab, Fidelity or Altruist holds your assets as independent custodian. We have trading authority, and you keep direct access to your accounts.'],
        ['How do you charge for investment management?', 'One asset-based advisory fee, disclosed in writing before your account opens. We receive no transaction-based commissions within the advisory relationship.'],
        ['Can I invest in private equity or private credit?', 'Yes, if you qualify as an accredited investor or qualified purchaser under federal securities law. We review every term with you before you commit.'],
        ['How often is my portfolio rebalanced?', 'Whenever an asset class moves outside its tolerance band, using new cash and tax-deferred accounts first to keep costs and taxes low.'],
        ['Can I exclude certain companies or industries?', 'Yes. Separately managed accounts are held in your name, which allows specific exclusions that pooled funds can’t accommodate.'],
        ['Do you coordinate with my CPA?', 'Yes. Gain budgeting, loss harvesting and any plan to unwind concentrated stock are coordinated with your CPA so your portfolio and your tax return stay aligned.'],
      ]),
    }),

    section({
      tone: 'stone',
      body: `<div class="grid grid--2">${[
        note('Find your 3D risk profile', 'Uncover a personalized risk profile as the starting point for a portfolio review.', link('Start the risk profile', 'https://app.advizr.com/ConsumerCampaignRegistration/?i=2f187e3a-a8af-426a-8d13-ea90f40f9ae4&h=eyJhbGciOiJSUzI1NiJ9.eyJpZCI6IjJmMTg3ZTNhLWE4YWYtNDI2YS04ZDEzLWVhOTBmNDBmOWFlNCIsInR5cGUiOjN9.m6Y4uLCAHXDYqm91pnBCTCHhlWE4pf2RSkr4MXo2nAU')),
        note('Watch a short seminar', 'An on-demand introduction to professionally managed money.', link('Watch now', 'https://polleywealth.seminarsoncall.com/seminar/managed-money')),
      ].join('')}</div>`,
    }),
  ].join('\n'),
  cta: {
    title: 'Bring us what you own today. <em>We’ll show you how it fits together.</em>',
    text: 'We’ll show you what each account is doing, where the pieces aren’t lining up yet and what a coordinated portfolio could look like for your family.',
    primary: ['Request a portfolio review', '/contact'],
    secondary: ['Book an introduction online', SITE.book],
  },
});
