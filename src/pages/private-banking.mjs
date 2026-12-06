import { hero, section, grid, tiles, index, btn, link } from '../ui.mjs';

export default () => ({
  slug: 'private-banking',
  section: 'services',
  title: 'Private Banking',
  description: 'High-yield savings, cash management, securities-backed lending and specialty lending, coordinated with your wealth plan by Polley Wealth Management.',
  body: [
    hero({
      eyebrow: 'Services · Private Banking',
      title: 'Cash, credit and lending, <em>coordinated with the plan.</em>',
      lede: 'High-yield savings, cash management and securities-backed lending, with access to residential, marine, aircraft, commercial and specialty lending, all considered alongside the rest of your wealth.',
      actions: btn('Talk with an advisor', '/contact') + link('Platform sign-in', '#platforms'),
    }),

    section({
      n: 1, eyebrow: 'What we offer',
      title: 'Three areas of <em>private banking.</em>',
      intro: 'These are the tools private banks and wealth managers use to keep liquidity working and to borrow on sensible terms, without disrupting the long-term portfolio.',
      body: grid([
        ['Cash and liquidity', 'High-yield savings, cash management accounts and securities-backed lending.'],
        ['Personal lending', 'Residential real estate lending, marine watercraft lending and aircraft lending.'],
        ['Business financing', 'Commercial real estate lending and specialty lending for business owners.'],
      ]),
    }),

    section({
      n: 2, tone: 'stone', id: 'platforms', eyebrow: 'Platforms',
      title: 'Sign in to <em>your accounts.</em>',
      intro: 'Our private banking platform is powered by Fispoke. Cash and savings accounts are held with the partners below.',
      body: tiles([
        ['Private Banking Platform', 'Powered by Fispoke', 'https://webapp.fispokeadvisors.com', 'Sign in'],
        ['Flourish', 'Cash management', 'https://www.flourish.com/login', 'Sign in'],
        ['StoneCastle', 'Insured cash', 'https://polleywealth.advisor.cash/', 'Sign in'],
        ['MaxMyInterest', 'High-yield savings', 'https://www.maxmyinterest.com/users/sign_in', 'Sign in'],
        ['Polley Wealth IFI High Yield Savings', 'High-yield savings', 'https://polleywealth.ifi.network/', 'Open'],
        ['All client portals', 'Custodian and dashboard sign-ins in one place', '/client-portals', 'View'],
      ]),
    }),

    section({
      n: 3, eyebrow: 'Related services',
      title: 'Liquidity is one part <em>of the whole picture.</em>',
      body: index([['Portfolio Management', '/portfolio-management'], ['Private Client', '/private-client'], ['Polley Family Office', '/polley-family-office'], ['Business Owners', '/business-owners']]),
    }),
  ].join('\n'),
});
