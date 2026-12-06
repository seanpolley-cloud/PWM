import { hero, section, cols, grid, ledger, note, btn, link } from '../ui.mjs';
import { SITE } from '../site.mjs';

export default () => ({
  slug: 'crypto-portfolios',
  section: 'services',
  title: 'Crypto Portfolios',
  description: 'A disciplined approach to digital assets: measured, risk-managed crypto allocations as a satellite within a broader wealth strategy.',
  body: [
    hero({
      crumb: ['Services', '/#services'],
      eyebrow: 'Crypto Portfolios',
      title: 'A disciplined approach <em>to digital assets.</em>',
      lede: 'Digital assets can play a limited role within a broader wealth strategy, but they deserve care. Our aim is not to speculate. It is to give you a structured way to decide whether a digital asset sleeve belongs in your portfolio, and how large it should be.',
      actions: btn('Schedule a conversation', '/contact') + link('Read the risks', '#risks'),
    }),

    section({
      n: 1, eyebrow: 'Our view',
      title: 'A satellite allocation, <em>never the centerpiece.</em>',
      body: cols(
        ['Our crypto allocations are intended as satellite positions within a broader wealth strategy, not as standalone investment options.'],
        ['When we work with a client on digital assets, the allocation comes with appropriate position sizing, a review of custody, tax awareness and a disciplined approach to rebalancing.']
      ),
    }),

    section({
      n: 2, tone: 'stone', eyebrow: 'Account types',
      title: 'Held in the structure <em>that fits your plan.</em>',
      intro: 'To integrate digital assets with your existing financial structure, crypto accounts can be opened across a range of account types.',
      body: grid([
        ['Taxable accounts', 'Individual, joint, trust and organizational accounts.'],
        ['Retirement accounts', 'Traditional IRA, Roth IRA and SEP IRA accounts.'],
      ], { cols: 2 }),
    }),

    section({
      n: 3, eyebrow: 'Portfolio construction',
      title: 'Sized for you, <em>not for the headlines.</em>',
      intro: 'Every investor is different. Whether any allocation suits you depends on your objectives, your resources and how much loss you can tolerate. Our construction process puts three things first.',
      body: ledger([
        ['Suitability', 'Sizing reflects your liquidity needs, total net worth, risk tolerance, tax profile and the role the digital asset sleeve is meant to play in your broader wealth strategy.'],
        ['Quality and custody', 'We focus on allocations made up of custodian-supported digital assets.'],
        ['Tax awareness', 'Rebalancing may trigger taxable events, so a tax-aware approach matters in every taxable account. Clients should consult their tax advisor to review all potential tax consequences.'],
      ]),
    }),

    section({
      n: 4, tone: 'dark', id: 'risks', eyebrow: 'Important risks',
      title: 'Understand the risks <em>before you invest.</em>',
      intro: 'Digital assets are highly volatile and speculative. Their value can fluctuate sharply and may lead to significant losses, including loss of principal. Before investing, we will walk you through the specific risks involved.',
      body: grid([
        ['Market and volatility risk', 'Crypto prices may rise or fall rapidly and are influenced by market sentiment, liquidity conditions, leverage, regulatory developments and technological change.'],
        ['Custody and platform risk', 'Digital assets may be held with third-party custodians, exchanges or platforms that could suffer operational failures, cybersecurity incidents, insolvency, fraud or restricted access.'],
        ['Regulatory and legal risk', 'The legal and regulatory environment for digital assets continues to evolve, which can affect their availability, transferability, reporting requirements and the economics of ownership.'],
        ['Technology and liquidity risk', 'Vulnerabilities in blockchain networks and smart contracts can lead to congestion or other disruption. Some digital assets may go through periods of reduced liquidity or limited market access.'],
      ], { cols: 2 }),
    }),

    section({
      body: note('Important disclosure', 'This material is for informational and discussion purposes only and should not be construed as personalized investment advice, a solicitation, or an offer to buy or sell any security or digital asset. Past performance is not indicative of future results. Digital assets are not insured by the FDIC or protected by the SIPC. Investors should carefully consider their investment objectives, risks, charges, tax consequences and overall suitability before investing.'),
    }),
  ].join('\n'),
  cta: { title: 'Exploring a measured, <em>risk-managed allocation?</em>', text: 'Let’s talk about how digital assets might fit into your overall financial picture.', secondary: ['Book a time online', SITE.book] },
});
