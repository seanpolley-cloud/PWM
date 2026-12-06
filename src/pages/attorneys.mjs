import { hero, section, cols, ledger, grid, faq, note, index, link, btn } from '../ui.mjs';
import { SITE } from '../site.mjs';

const list = (items) => `<ul>${items.map((i) => `<li>${i}</li>`).join('')}</ul>`;

export default () => ({
  slug: 'attorneys',
  section: 'clients',
  title: 'Wealth Management for Attorneys',
  description: 'Coordinated investment, tax, retirement, risk and estate planning for attorneys and law firm partners, from an independent fiduciary in Orlando.',
  body: [
    hero({
      crumb: ['Clients', '/#clients'],
      eyebrow: 'Attorneys',
      title: 'Your practice demands everything. <em>Your wealth deserves one clear strategy.</em>',
      lede: 'For attorneys, law firm partners and legal professionals who earn well but have little time to manage the complexity that comes with it.',
      actions: btn('Schedule a conversation', '/contact') + link('Book a call', SITE.book),
    }),

    section({
      n: 1, eyebrow: 'Legal careers',
      title: 'Financial lives shaped by <em>the practice.</em>',
      body: cols(
        ['Between client matters, court appearances, firm leadership and billable hours, important financial decisions become fragmented or delayed.',
          'We coordinate your investments, taxes, retirement benefits, risk management and estate planning within one strategy, so you can stay focused on the practice.'],
        ['Legal careers bring challenges standard planning often misses: uneven income, partnership capital requirements, profit-sharing, deferred compensation, firm retirement plans and professional liability.',
          'Our process looks at how these pieces work together, not only at how the portfolio performs.']
      ),
    }),

    section({
      n: 2, tone: 'dark', eyebrow: 'What we coordinate',
      title: 'A complex compensation structure, <em>turned into lasting wealth.</em>',
      body: ledger([
        ['Firm benefits and retirement', 'Retirement, pension, profit-sharing and cash balance plans, deferred compensation, capital calls, equity partner distributions, pension elections, retirement income and Social Security.'],
        ['Investment management', 'Portfolio design that reflects your income, tax exposure, firm ownership and liquidity needs, with tax-aware asset placement and ongoing risk and diversification reviews.'],
        ['Proactive tax planning', 'Working with your tax professionals on estimated payments, retirement contributions, Roth conversions, charitable giving, capital gains and partnership income.'],
        ['Risk and asset protection', 'Disability income, life and umbrella coverage, malpractice coordination, business continuity and long-term care, with specialists brought in when needed.'],
        ['Estate planning', 'Wills and trusts, beneficiary designations, powers of attorney, healthcare directives and wealth transfer, coordinated with your estate counsel.'],
      ]),
    }),

    section({
      n: 3, tone: 'stone', eyebrow: 'Why attorneys choose us',
      title: 'Focused advice that <em>respects your time.</em>',
      body: grid([
        ['We understand legal compensation', 'Partnership income, firm benefits, deferred compensation, capital contributions and variable distributions need more than a retirement calculator.'],
        ['We respect your time', 'We organize the details, identify the decisions that need your attention and present them clearly, without burying you in administration.'],
        ['We coordinate the whole picture', 'Investments do not work in isolation from taxes, insurance, estate planning, business interests and retirement goals.'],
        ['We give you a clear view', 'A secure online portal shows your accounts, assets, liabilities, cash flow, goals and progress in one place.'],
      ], { cols: 2 }),
    }),

    section({
      n: 4, eyebrow: 'Questions',
      title: 'What attorneys <em>often ask.</em>',
      body: faq([
        ['How can a busy attorney manage wealth more effectively?', 'By putting investments, taxes, retirement benefits, risk management and estate planning within one strategy, managed by a team that brings you only the decisions that need you.'],
        ['Does tax planning eliminate taxes?', 'No. It lets you make informed decisions before the tax consequences become fixed, rather than discovering them afterward.'],
        ['Will you work with my CPA and estate attorney?', 'Yes. We collaborate with your tax professionals and coordinate with qualified legal and insurance professionals when specialized advice or implementation is needed.'],
        ['What does a risk review cover?', list(['Disability income protection', 'Life insurance', 'Umbrella liability coverage', 'Malpractice insurance coordination', 'Business continuity planning', 'Asset protection considerations', 'Long-term-care planning', 'Beneficiary and ownership reviews'])],
        ['What estate decisions do you help coordinate?', list(['Wills and trusts', 'Beneficiary designations', 'Powers of attorney', 'Healthcare directives', 'Wealth-transfer strategies', 'Charitable planning', 'Business succession', 'Multigenerational family planning'])],
      ]),
    }),

    section({
      n: 5, tone: 'stone',
      body: note('If your finances have become too important, and too complex, for disconnected accounts.', 'Take a five-minute assessment written for attorneys, and see whether there is a strong foundation for a conversation.', link('Take the assessment', 'https://myfiveminute.azurewebsites.net/quiz/selected/seanpolley/?q=attorneys') + link('Book a call', SITE.book)),
    }),

    section({
      eyebrow: 'Explore',
      title: 'Related <em>pages.</em>',
      body: index([
        ['Private Client', '/private-client'],
        ['Portfolio Management', '/portfolio-management'],
        ['Financial Plans', '/financial-plans'],
        ['Business Owners', '/business-owners'],
        ['Physicians', '/physicians'],
        ['Professional Athletes', '/professional-athletes'],
      ]),
    }),
  ].join('\n'),
  cta: { secondary: ['Book a call online', SITE.book] },
});
