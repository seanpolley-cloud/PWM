import { hero, section, cols, grid, quote, note, link, btn, index, prose } from '../ui.mjs';
import { SITE } from '../site.mjs';

const list = (items) => `<div class="prose"><ul>${items.map((i) => `<li>${i}</li>`).join('')}</ul></div>`;
const fee = (a, b) => `<p class="eyebrow eyebrow--light" style="margin-top:22px">Onboarding ${a}<i></i>${b}</p>`;

export default () => ({
  slug: 'private-client',
  section: 'services',
  title: 'Private Client',
  description: 'Private Client is life-focused financial planning from Polley Wealth Management: protect, live, grow and give, coordinated through annual memberships.',
  preload: '/img/skyline.webp',
  body: [
    hero({
      eyebrow: 'Services · Private Client',
      title: 'Financial planning that begins <em>with your story.</em>',
      lede: 'Most advisors ask about your portfolio. We start with your life: the people you love, the life you have worked to build and the legacy you want to leave.',
      actions: btn('Schedule a conversation', '/contact') + link('See the memberships', '#memberships'),
      image: '/img/skyline.webp',
      alt: 'The Orlando skyline across Lake Eola at golden hour',
    }),

    section({
      n: 1, eyebrow: 'Four pillars',
      title: 'The four pillars <em>of personal finance.</em>',
      body: grid([
        ['Protect', 'Your family, your lifestyle and your property, safeguarded through comprehensive financial planning.'],
        ['Live', 'Predictable income you can count on, guided by an experienced advisor.'],
        ['Grow', 'Your assets, managed with discipline to secure your financial future.'],
        ['Give', 'Generously, to the people and causes that matter most to you.'],
      ], { cols: 2 }),
    }),

    section({
      n: 2, tone: 'stone', eyebrow: 'Our approach',
      title: 'Planning is never <em>just about the numbers.</em>',
      body: cols(
        ['Every figure on a balance sheet connects to something that matters far more than the number itself. Yet many people go their whole lives without an advisor who recognizes it.',
          'Our advisors act as your financial directors, not order-takers. We take the time to learn your story: where you have been, where you are going, who you are protecting, what you are building and how you see it all coming together.'],
        ['You may have sat across from advisors who spoke at you, offered a generic plan dressed up as personal service and measured success only in returns. We listen first, to what you value, what you fear losing and who you are working for.',
          'Careers peak, children grow and businesses reach pivotal decisions faster than expected. The window to build something meaningful is open now, and your plan should honor all of it.']
      ),
    }),

    section({
      tone: 'paper', body: quote('Your story deserves a financial plan <em>as remarkable as the life you are living.</em>', 'Let’s begin with your story'),
    }),

    section({
      n: 3, tone: 'dark', id: 'memberships', eyebrow: 'Memberships',
      title: 'Three levels of <em>ongoing partnership.</em>',
      intro: 'Each membership includes year-round coordination, your Personal Financial Dashboard and virtual family office access to Polley Family Office, a separate company.',
      body: grid([
        ['Bronze', list([
          'Annual review meeting with your advisor',
          'Ongoing collaboration and coordination year-round',
          'Unlimited non-tax planning priorities, carried out by Polley Family Office specialists',
          'Personal Financial Dashboard',
          'Healthcare and Financial Power of Attorney documents for family members',
          'Virtual family office access to Polley Family Office',
        ]) + fee('$1,000', '$250 a month')],
        ['Silver', list([
          'Annual review meeting, plus up to three more planning meetings each year',
          'Ongoing collaboration and coordination year-round',
          'Unlimited non-tax planning priorities, carried out by Polley Family Office specialists',
          'Dedicated financial planning: retirement projections, cash flow management and income strategy',
          'Personal Financial Dashboard',
          'Healthcare and Financial Power of Attorney documents for family members',
          'Virtual family office access to Polley Family Office',
        ]) + fee('$1,000', '$600 a month')],
        ['Gold', list([
          'Annual review meeting, plus more planning meetings as needed',
          'Annual Family Wealth Meeting',
          'Ongoing collaboration and coordination year-round',
          'Always-current planning across investments, taxes, estate and business interests',
          'Personal and Business Financial Dashboard',
          'Healthcare and Financial Power of Attorney documents for family members',
          'Virtual family office access to Polley Family Office',
        ]) + fee('$1,000', 'Tailored monthly fee')],
      ], { cols: 3, numbered: false }) + `<div class="actions">${btn('Get started', SITE.book, 'paper')}</div>`,
    }),

    section({
      n: 4, eyebrow: 'The family office',
      title: 'What is <em>a family office?</em>',
      body: prose(['A family office is a private firm that manages the complete financial life of a wealthy family. It brings the family’s advisors, accountants, attorneys, insurance agents and bankers into one coordinated team that sees every account and obligation at once.',
        'Services include investment management, tax planning, estate planning, philanthropy, insurance, business advisory and legal coordination. Polley Family Office is a separate company from Polley Wealth Management. Polley Private Client members get virtual family office access to it as part of their membership.',
        `<p>${link('Explore Polley Family Office', '/polley-family-office')}</p>`]),
    }),

    section({
      n: 5, tone: 'stone', eyebrow: 'Resources',
      title: 'Two ways to <em>start on your own.</em>',
      body: `<div class="grid grid--2">${[
        note('Retirement readiness in five minutes', 'Answer a short set of questions for pre-retirees and retirees and see where you stand.', link('Take the assessment', 'https://myfiveminute.azurewebsites.net/quiz/selected/seanpolley/?q=pre-and-post-retirees')),
        note('Reinventing Retirement', 'A free ebook for anyone thinking seriously about what the next chapter should look like.', link('Get the free ebook', 'https://polleywealth.reinventingretirementebook.com/')),
      ].join('')}</div>`,
    }),

    section({
      n: 6, eyebrow: 'Related services',
      title: 'Planning works best <em>alongside the portfolio.</em>',
      body: index([['Portfolio Management', '/portfolio-management'], ['Polley Family Office', '/polley-family-office'], ['Financial Plans', '/financial-plans'], ['Planning Process', '/planning-process']]),
    }),
  ].join('\n'),
  cta: { primary: ['Schedule a conversation', '/contact'], secondary: ['Book an introduction online', SITE.book] },
});
