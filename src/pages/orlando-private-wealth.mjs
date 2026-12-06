import { hero, section, prose, cols, ledger, grid, faq, index, link, btn } from '../ui.mjs';
import { SITE } from '../site.mjs';

const QA = () => [
  ['What is private wealth management?', 'Private wealth management is a comprehensive advisory service that coordinates investments, tax strategy, estate planning, retirement income, risk management and other financial disciplines into a single strategy. It is designed for individuals and families whose wealth has grown enough to require that level of coordination. The goal is to help clients make informed decisions about their full financial picture, with all the moving parts accounted for.'],
  ['How is Polley Wealth Management different from a financial advisor at a bank or brokerage?', 'Polley Wealth Management is an independent registered investment adviser. We have no proprietary products, no sales quotas and no institutional inventory to place. We operate under a fiduciary standard, meaning our obligation runs to the client. Advisers at banks and brokerages may operate under a suitability standard, which allows recommendations that are appropriate but not necessarily in the client’s best interest.'],
  ['What types of clients does Polley Wealth Management serve?', 'We serve high-net-worth families, physicians, attorneys, business owners and professional athletes in Florida and throughout the country. Our clients share a common trait: their wealth has grown past the point where a single-product or single-account approach serves them well, and they need an adviser who can coordinate across every financial discipline.'],
  ['How much money do I need to work with a private wealth manager?', 'Private wealth management is designed for individuals and families with significant investable assets. If you are navigating a concentrated stock position, a business transition, multi-generational estate planning or retirement income distribution, a conversation with our team will clarify whether the engagement is the right fit.'],
  ['Does Polley Wealth Management work with my CPA and attorney?', 'Yes. We collaborate with our clients’ existing professional advisors, including CPAs, estate attorneys, insurance specialists and business advisors. Coordination across those relationships is a central part of how we deliver value.'],
  ['Where is Polley Wealth Management located?', `Our office is in downtown Orlando at ${SITE.address.join(', ')}. We serve clients throughout Florida, including Winter Park, Maitland, Windermere, Lake Nona, Dr. Phillips, Celebration and the surrounding communities.`],
];

export default () => ({
  slug: 'orlando-private-wealth',
  section: 'firm',
  title: 'Orlando Private Wealth Management',
  description: 'Private wealth management in Orlando, Florida: an independent, fiduciary RIA coordinating investments, taxes, estate and retirement planning for high-net-worth families and professionals.',
  head: `<script type="application/ld+json">${JSON.stringify({
    '@context': 'https://schema.org', '@type': 'FAQPage',
    mainEntity: QA().map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
  }).replace(/</g, '\\u003c')}</script>`,
  body: [
    hero({
      eyebrow: 'Orlando Private Wealth Management',
      title: 'Your wealth deserves <em>more than a portfolio.</em>',
      lede: 'An independent registered investment adviser in downtown Orlando, coordinating every part of a family’s financial life into one strategy.',
      actions: btn('Schedule a conversation', '/contact') + link('Book a call', SITE.book),
      image: '/img/skyline.webp',
      alt: 'The Orlando skyline across Lake Eola at golden hour',
    }),

    section({
      n: 1, eyebrow: 'A system, not an account',
      title: 'At a certain level, wealth <em>becomes a system.</em>',
      body: cols(
        ['Investments connect to taxes. Taxes influence estate plans. Estate plans affect business interests, and cash flow shapes retirement. Each part affects the others, and a gap in one area can quietly hold back progress in another.',
          'Our role is to bring every part of a client’s financial life into one coherent strategy, so decisions are made with the complete picture in view.'],
        ['Polley Wealth Management works with high-net-worth families, physicians, attorneys, business owners and professional athletes throughout Central Florida and beyond.',
          'We are neither a brokerage nor a bank. We offer no proprietary products and keep no sales inventory. We are paid through advisory fees that align with client outcomes, and that independence is the foundation of how we work.']
      ),
    }),

    section({
      n: 2, tone: 'dark', eyebrow: 'Who we serve',
      title: 'Families and professionals <em>with complex wealth.</em>',
      intro: 'Our clients have accumulated meaningful wealth and need an advisor who can see the whole landscape, coordinate across disciplines and help them make decisions they can trust.',
      body: ledger([
        ['High-net-worth families', 'Generational wealth transfer, concentrated stock positions, real estate holdings and charitable giving, coordinated year after year.', '/private-client'],
        ['Physicians', 'Student loans, practice ownership and partnership structures, disability and malpractice risk, and retirement planning for a compressed earning timeline.', '/physicians'],
        ['Attorneys', 'Partner equity, uneven compensation and deferred income arrangements that need more than conventional advice.', '/attorneys'],
        ['Business owners', 'Personal wealth balanced against business cash flow, succession, buy-sell agreements, key-person risk and the eventual transition out of the company.', '/business-owners'],
        ['Professional athletes', 'Short earning windows that make every decision count, handled with the discretion and discipline the relationship requires.', '/professional-athletes'],
      ]),
    }),

    section({
      n: 3, eyebrow: 'Choosing a wealth manager',
      title: 'What to look for <em>in a wealth manager.</em>',
      body: grid([
        ['Independence', 'An adviser who works for a bank, brokerage or insurance company may have obligations that compete with your interests. An independent registered investment adviser works under a fiduciary standard, with no proprietary products to promote.'],
        ['Scope', 'An advisor who manages your portfolio without understanding your tax situation, estate plan, business interests or insurance is managing a piece of your wealth in isolation. Real planning coordinates every discipline.'],
        ['Experience', 'Advisers who mostly serve clients still saving may lack the depth for concentrated positions, business transitions, multi-generational planning or retirement income. Ask how they handle the complexity of your situation.'],
        ['Process', 'A sound wealth strategy follows a disciplined process. It starts with listening, moves to analysis, makes recommendations grounded in evidence and changes as your circumstances do.'],
      ], { cols: 2 }),
    }),

    section({
      n: 4, tone: 'stone', eyebrow: 'Questions',
      title: 'Frequently <em>asked questions.</em>',
      intro: `If you cannot find the answer you need, email <a href="mailto:${SITE.email}">${SITE.email}</a> or call <a href="tel:${SITE.tel}">${SITE.phone}</a>.`,
      body: faq(QA()),
    }),

    section({
      n: 5, eyebrow: 'Visit',
      title: 'In the heart of <em>downtown Orlando.</em>',
      body: `<div class="offset">${prose([`<strong>${SITE.name}</strong><br>${SITE.address.join('<br>')}<br><a href="tel:${SITE.tel}">${SITE.phone}</a>`, 'Monday to Thursday, 9 am to 5 pm. Friday, 9 am to 4 pm. Closed Saturday and Sunday.'])}<div class="actions">${btn('Schedule a conversation', '/contact')}${link('Our firm', '/our-firm')}</div></div>`,
    }),

    section({
      tone: 'stone', eyebrow: 'Explore',
      title: 'Related <em>pages.</em>',
      body: index([
        ['Our Firm', '/our-firm'],
        ['Planning Process', '/planning-process'],
        ['Private Client', '/private-client'],
        ['Portfolio Management', '/portfolio-management'],
        ['Polley Family Office', '/polley-family-office'],
        ['Sean Polley', '/sean-polley'],
      ]),
    }),
  ].join('\n'),
  cta: { secondary: ['Book a call online', SITE.book] },
});
