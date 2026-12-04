import { hero, section, cols, ledger, quote, note, index, btn, link } from '../ui.mjs';
import { SITE } from '../site.mjs';

export default {
  slug: 'polley-family-office',
  section: 'services',
  title: 'Polley Family Office',
  description: 'Polley Family Office brings tax, wealth, legal, business and risk planning into one coordinated team for families with complex financial lives.',
  body: [
    hero({
      tone: 'dark',
      eyebrow: 'Services · Polley Family Office',
      title: 'One coordinated team <em>for the whole family.</em>',
      lede: 'A five-pillar system that brings together advanced tax planning, multi-generational wealth management, legal alignment, business owner support and lifestyle-centered risk management.',
      actions: btn('Schedule a conversation', '/contact', 'paper') + link('Visit polleyfamilyoffice.com', 'https://polleyfamilyoffice.com/', 'textlink textlink--light'),
    }),

    section({
      n: 1, eyebrow: 'Defined',
      title: 'What is <em>a family office?</em>',
      body: cols(
        ['A family office is a private firm that manages the complete financial life of a wealthy family. It brings the family’s advisors, accountants, attorneys, insurance agents and bankers into one coordinated team that sees every account and obligation at once.'],
        ['Services include investment management, tax planning, estate planning, philanthropy, insurance, business advisory and legal coordination. Some offices also oversee household staff and travel.']
      ),
    }),

    section({
      tone: 'stone',
      body: quote('The difference is integration. Tax strategy is built alongside the CPA and tested against the estate plan and the portfolio <em>before anyone acts.</em>', 'Family office versus wealth advisory firm'),
    }),

    section({
      n: 2, eyebrow: 'Five pillars',
      title: 'Every decision answers to <em>what the family values most.</em>',
      body: ledger([
        ['Tax planning', ['Taxes are often the largest expense a family never sees coming, because they are handled after the fact instead of planned for. We take a proactive, multi-year approach to how income, investments, business interests, giving and the estate plan affect what you owe.',
          'That means timing income and deductions, managing capital gains, planning around liquidity events and passing assets to the next generation as efficiently as possible. Your CPA handles preparation and filing, so planning decisions are made before the year closes.']],
        ['Wealth management', 'Your investments should serve your plan, not compete with it. We align the portfolio with your tax strategy, cash flow, estate plan and long-term goals. Investment management is provided through Polley Wealth Management, an independent registered investment adviser, and coordinated with the rest of your family office team.'],
        ['Legal', 'Trusts, entities, wills and business agreements are often drafted at different times by different attorneys, and they drift out of step with your goals and each other. We review them as a whole, flag where documents, titling and beneficiary designations no longer match your intentions and work alongside your attorneys so changes are made with the full picture in view.'],
        ['Business advisory', 'For many families the business is the largest asset and the hardest to plan around. We bring it together with your personal wealth plan: succession and exit planning, preparing for a liquidity event, buy-sell arrangements, key person risk and how the business fits your estate and tax strategy.'],
        ['Risk mitigation', 'We review your protection strategy as a whole: life, disability, long-term care, liability and business coverage. We make sure each policy is owned correctly, fits your estate and tax plan and leaves no gaps where your exposure is greatest, and we coordinate changes with your attorney, CPA and insurance professionals.'],
      ]),
    }),

    section({
      n: 3, tone: 'stone', eyebrow: 'Membership',
      title: 'Family office services <em>through Private Client.</em>',
      body: note('Bronze, Silver and Gold memberships', 'Private Client memberships include access to the Polley Family Office specialist network, with year-round coordination and planning priorities carried out by our family office specialists.', link('Compare memberships', '/private-client#memberships')),
    }),

    section({
      n: 4, eyebrow: 'Related services',
      title: 'Explore <em>further.</em>',
      body: index([['Private Client', '/private-client'], ['Portfolio Management', '/portfolio-management'], ['Business Owners', '/business-owners'], ['Planning Process', '/planning-process']]) +
        `<p class="disclaimer">Polley Family Office does not provide tax or legal advice. Our role is to make sure the right tax and legal expertise is applied at the right time, in coordination with the rest of your plan.</p>`,
    }),
  ].join('\n'),
  cta: { primary: ['Schedule a conversation', '/contact'], secondary: ['Book an introduction online', SITE.book] },
};
