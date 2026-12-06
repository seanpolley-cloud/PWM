import { hero, section, cols, bullets, ledger, grid, faq, tiles, index, link, btn } from '../ui.mjs';
import { SITE } from '../site.mjs';

const list = (items) => `<ul>${items.map((i) => `<li>${i}</li>`).join('')}</ul>`;

export default () => ({
  slug: 'physicians',
  section: 'clients',
  title: 'Wealth Management for Physicians',
  description: 'Financial planning and private wealth management for physicians, practice owners and healthcare professionals, from an independent fiduciary in Orlando.',
  body: [
    hero({
      crumb: ['Clients', '/#clients'],
      eyebrow: 'Physicians',
      title: 'The white coat <em>changes the math.</em>',
      lede: 'You start earning a decade later, then income arrives fast. We coordinate your investments, taxes, retirement plan, insurance, estate plan and practice interests within one clear strategy.',
      actions: btn('Schedule a conversation', '/contact') + link('Get your Physician LifeScore', 'https://seanpolley.thephysicianlifescore.com/'),
    }),

    section({
      n: 1, eyebrow: 'A different schedule',
      title: 'Why generic advice <em>tends to fail physicians.</em>',
      body: cols(
        ['The financial life behind a white coat runs on a different schedule than most careers. You start earning a decade later than your peers, often carrying six figures of education debt into your first attending year.',
          'Then income arrives fast. Compensation gets complicated, tax exposure climbs, and the hours that would let you sort it out are the same hours you owe your patients.'],
        ['That compressed timeline is why decisions that would be reversible for someone at forty become expensive when you are catching up.',
          'Whether you are still in training or already own the practice, the work is the same at its core. We help you see the full picture, understand the tradeoffs and put your income to work on the life you actually want.']
      ),
    }),

    section({
      n: 2, tone: 'stone', eyebrow: 'Who we serve',
      title: 'For medical careers that have <em>outgrown disconnected advice.</em>',
      intro: 'Whether your income comes from salary, productivity bonuses, partnership distributions, 1099 work, K-1 income, deferred compensation or practice ownership, the plan should account for all of it.',
      body: bullets([
        'Physicians and surgeons',
        'Medical practice owners and partners',
        'Dentists and dental practice owners',
        'Healthcare executives',
        'Employed physicians',
        'Independent contractors',
        'Dual-physician households',
        'Physicians preparing to buy, sell or leave a practice',
        'Retired medical professionals',
      ]),
    }),

    section({
      n: 3, tone: 'dark', eyebrow: 'What we coordinate',
      title: 'From residency to legacy, <em>one connected plan.</em>',
      body: ledger([
        ['Investment management', 'Diversified portfolios built around your goals, risk tolerance, tax situation and career stage, with attention to account location, liquidity and concentrated positions.'],
        ['Tax planning', 'A year-round view of how income, investments, retirement accounts, giving and practice interests work together, coordinated with your CPA and attorney.'],
        ['Financial planning', 'Cash flow, student debt, insurance, college funding and financial independence, with a plan that evolves as your career and family change.'],
        ['Retirement planning', 'Disciplined saving for a career that peaks later, and a clear answer to when work can become optional.'],
        ['Risk management', 'Own-occupation disability, liability and practice coverage reviewed so the plan is protected without unnecessary cost.'],
        ['Practice consulting', 'Your practice may be your largest asset. We connect its economics, from valuation to buy-sell planning, with your personal wealth strategy.'],
        ['Estate and legacy', 'Working with your estate attorney so accounts, documents, insurance and wishes all support the same plan.'],
      ]),
    }),

    section({
      n: 4, eyebrow: 'The detail',
      title: 'Questions physicians <em>often ask.</em>',
      body: faq([
        ['How do you build a physician’s portfolio?', ['Investment management should do more than pursue returns. It should support the goals that matter most while limiting the risks that could cause lasting harm. We build around your:', list(['Financial goals', 'Risk tolerance', 'Tax situation', 'Cash-flow needs', 'Career stage', 'Retirement timeline', 'Existing assets and liabilities']), 'Strategies may include traditional and alternative investments when appropriate.']],
        ['How can physicians reduce taxes and keep more of what they earn?', ['Tax planning is not a once-a-year event. It should guide decisions throughout the year. Areas we may examine include:', list(['W-2, 1099, K-1 and partnership income', 'Retirement-plan contributions', 'Roth conversions', 'Tax-efficient investing', 'Capital-gains management', 'Charitable giving strategies', 'Practice ownership and entity structure', 'Multistate income and residency issues', 'Business-sale and succession planning', 'Estate and wealth-transfer strategies'])]],
        ['What should a physician’s financial plan include?', ['Each recommendation should support both your current needs and long-term goals. We help physicians plan for:', list(['Medical school debt and student-loan repayment', 'Public Service Loan Forgiveness', 'Home purchases and major expenses', 'Disability and life insurance', 'Asset protection and liability exposure', 'Retirement savings', 'College funding', 'Practice acquisition or partnership', 'Financial independence', 'Estate and legacy planning', 'Charitable giving', 'Retirement-income distribution'])]],
        ['How do you approach retirement planning?', ['The goal is not simply a target account balance. It is the financial capacity to support the life you want. We help you determine:', list(['How much you need to retire', 'When work can become optional', 'How much to save each year, and in which accounts', 'How taxes may affect retirement income', 'How to create reliable income from your assets', 'How healthcare and long-term-care costs may affect the plan', 'How to coordinate Social Security, pensions and investment withdrawals'])]],
        ['Which risks do you review?', ['Physicians face risks standard plans often overlook, from loss of income to gaps between personal and practice coverage. We review:', list(['Own-occupation disability insurance', 'Life insurance', 'Personal and business liability', 'Umbrella coverage', 'Long-term-care planning', 'Emergency reserves', 'Practice-related insurance', 'Business continuity', 'Asset ownership and protection structures'])]],
        ['How can an advisor help a medical practice owner?', ['Practice decisions affect income, taxes, retirement, liability and long-term independence. Our planning may address:', list(['Practice valuation', 'Partnership and compensation structures', 'Employee retirement plans', 'Cash-flow management', 'Practice acquisition', 'Buy-sell planning', 'Key-person protection', 'Succession planning', 'Practice sale or transition', 'Coordination between business and personal assets'])]],
        ['What does estate coordination cover?', ['We work with your estate-planning attorney to coordinate:', list(['Wills and trusts', 'Beneficiary designations', 'Powers of attorney', 'Healthcare directives', 'Asset ownership', 'Estate-tax exposure', 'Wealth-transfer strategies', 'Charitable planning', 'Business succession', 'Multigenerational family planning'])]],
      ]),
    }),

    section({
      n: 5, tone: 'stone', eyebrow: 'Why physicians choose us',
      title: 'Advice built around <em>the life you lead.</em>',
      body: grid([
        ['Fiduciary advice', 'As an independent fiduciary, we are required to put your interests first. Fees, services and material conflicts are disclosed clearly.'],
        ['Physician experience', 'Delayed earnings, student debt, productivity pay, partnership income and liability exposure are planned for, not treated as a standard retirement case.'],
        ['Coordination', 'Your CPA, estate attorney, insurance specialist and practice consultant work toward one financial strategy instead of in isolation.'],
        ['Personal service', 'Dedicated support, proactive communication and direct access to your advisory team. We deliberately limit the number of relationships we serve.'],
        ['Secure technology', 'A client portal with portfolio reporting, balances, planning results, goal progress and secure document sharing. The technology gives visibility; the team gives judgment.'],
      ]),
    }),

    section({
      n: 6, eyebrow: 'Start here',
      title: 'See where you stand <em>in a few minutes.</em>',
      body: tiles([
        ['Physician LifeScore', 'A personal score across the financial areas that matter most to physicians.', 'https://seanpolley.thephysicianlifescore.com/', 'Get your score'],
        ['5-minute assessment', 'A short set of questions for doctors to see whether there is a strong foundation for a conversation.', 'https://myfiveminute.azurewebsites.net/quiz/selected/seanpolley/?q=doctors', 'Take the assessment'],
      ], { cols: 2 }),
    }),

    section({
      tone: 'stone', eyebrow: 'Explore',
      title: 'Related <em>pages.</em>',
      body: index([
        ['Private Client', '/private-client'],
        ['Portfolio Management', '/portfolio-management'],
        ['Polley Family Office', '/polley-family-office'],
        ['Business Owners', '/business-owners'],
        ['Attorneys', '/attorneys'],
        ['Professional Athletes', '/professional-athletes'],
      ]),
    }),
  ].join('\n'),
  cta: { secondary: ['Book a call online', SITE.book] },
});
