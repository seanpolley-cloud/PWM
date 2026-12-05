import { hero, section, ledger, tiles, note, index, btn, link } from '../ui.mjs';
import { SITE } from '../site.mjs';

const plan = (price, text) => [`<p class="eyebrow" style="margin-bottom:4px"><b>${price}</b></p>`, text];

export default {
  slug: 'financial-plans',
  section: 'services',
  title: 'Financial Plans',
  description: 'One-time financial plans from Polley Wealth Management: a total plan, or individual plans for retirement income, Social Security, taxes, estate documents, investments and business valuation.',
  body: [
    hero({
      eyebrow: 'Services · Financial Plans',
      title: 'Looking for <em>a one-time plan?</em>',
      lede: 'Choose a single plan, several plans or the complete Total Financial Plan. Each is prepared by our advisors and priced up front.',
      actions: btn('Request a plan', '/contact') + link('Book a call', SITE.book),
    }),

    section({
      n: 1, eyebrow: 'The complete plan',
      title: 'The Total <em>Financial Plan.</em>',
      body: `<div class="grid grid--2">${note('Total Financial Plan · from $3,497', 'A comprehensive plan that brings every individual plan together, including business valuation, investment analysis, a retirement income plan and tax planning analysis, for every aspect of your financial life.', btn('Request the Total Financial Plan', '/contact'))}${note('Wealth Plan Gold · from $10,000', 'Our most comprehensive one-time engagement: short- and long-term goals, the tasks to reach them and the investment strategies to support them.', link('Explore Wealth Plan Gold', '/wealth-plan-gold'))}</div>`,
    }),

    section({
      n: 2, tone: 'stone', eyebrow: 'Individual plans',
      title: 'Plans for <em>a single question.</em>',
      body: ledger([
        ['Financial Blueprint', plan('$497', 'A complete snapshot of your net worth: every household asset, insurance policy and trust-owned asset in one view.')],
        ['Social Security Plan', plan('$747', 'A Social Security maximization plan that shows when to claim and how claiming fits your retirement income.')],
        ['Investment Analysis', plan('$997', 'Research and evaluation of your portfolio’s allocation and risk level.')],
        ['Retirement Analysis', plan('$997', 'Are you on track to retire without running out of money? An analysis of your probability of success.')],
        ['Retirement Income Plan', plan('$2,497', 'How to generate income safely in retirement, with the tax planning to support it.')],
        ['Tax Planning Analysis', plan('$2,497', 'A close look at the opportunities to reduce your tax burden.')],
        ['Estate Plan', plan('$2,497', 'For married and single individuals: Wills, Powers of Attorney for Finances, Advance Health Care Directives, Powers of Attorney for Health Care and HIPAA Releases.')],
        ['Business Valuation', plan('$4,497', 'An estimate of your business’s current value based on its financial performance.')],
      ]),
    }),

    section({
      n: 3, eyebrow: 'Five-minute assessments',
      title: 'Not sure which plan <em>you need?</em>',
      intro: 'Each short assessment points to where your attention belongs first.',
      body: tiles([
        ['Retirement', 'For pre-retirees and retirees.', 'https://myfiveminute.azurewebsites.net/quiz/selected/seanpolley/?q=pre-and-post-retirees', 'Start'],
        ['Taxes', 'Find where you may be overpaying.', 'https://myfiveminute.azurewebsites.net/quiz/selected/seanpolley/?q=taxes', 'Start'],
        ['Estate planning', 'Check whether your documents are in order.', 'https://myfiveminute.azurewebsites.net/quiz/selected/seanpolley/?q=estate-planning', 'Start'],
      ]),
    }),

    section({
      n: 4, tone: 'stone', eyebrow: 'Ongoing planning',
      title: 'Prefer a plan <em>that stays current?</em>',
      intro: 'Private Client memberships keep your plan up to date year-round, with regular meetings and coordination across investments, taxes, estate and business interests.',
      body: index([['Private Client', '/private-client'], ['Portfolio Management', '/portfolio-management'], ['Polley Family Office', '/polley-family-office'], ['Planning Process', '/planning-process']]),
    }),
  ].join('\n'),
  cta: { title: 'Choose a plan, <em>or talk it through first.</em>', text: 'Discuss by phone or video, whichever suits you.', primary: ['Request a plan', '/contact'], secondary: ['Book a call online', SITE.book] },
};
