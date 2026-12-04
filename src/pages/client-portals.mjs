import { hero, section, tiles, note, link } from '../ui.mjs';
import { SITE } from '../site.mjs';

export default {
  slug: 'client-portals',
  title: 'Client Portals',
  description: 'Sign in to your Polley Wealth Management financial dashboard, custodian accounts and private banking platforms.',
  body: [
    hero({
      eyebrow: 'Client Portals',
      title: 'Your accounts, <em>in one place to start.</em>',
      lede: 'Sign in to your financial dashboard, your custodian accounts and our private banking platforms. Each link opens the provider’s own secure site in a new tab.',
    }),

    section({
      n: 1, eyebrow: 'Dashboard and reporting',
      title: 'Your financial picture <em>and portfolio reports.</em>',
      body: tiles([
        ['FinDash', 'The Polley Wealth Management financial dashboard.', 'https://www.findash.ai/polleywealth', 'Sign in'],
        ['Orion Client Portal', 'Portfolio reporting and performance.', 'http://portfoliologin.com/', 'Sign in'],
      ], { cols: 2 }),
    }),

    section({
      n: 2, tone: 'stone', eyebrow: 'Custodians',
      title: 'Where your assets <em>are held.</em>',
      intro: 'Your assets are held with independent custodians, separate from the advice we give.',
      body: tiles([
        ['Charles Schwab', 'Schwab client accounts.', 'https://client.schwab.com', 'Sign in'],
        ['Fidelity', 'Fidelity accounts through Wealthscape.', 'https://www.wealthscape.com/', 'Sign in'],
        ['Altruist', 'Altruist client accounts.', 'https://app.altruist.com/login', 'Sign in'],
        ['Betterment', 'Robo Portfolios accounts.', 'https://clients.betterment.com/polley-wealth-management-llc/app/login', 'Sign in'],
      ], { cols: 2 }),
    }),

    section({
      n: 3, eyebrow: 'Private banking',
      title: 'Cash management <em>and lending.</em>',
      body: tiles([
        ['Private Banking Platform', 'Powered by Fispoke.', 'https://webapp.fispokeadvisors.com', 'Sign in'],
        ['Flourish', 'Cash management accounts.', 'https://www.flourish.com/login', 'Sign in'],
        ['StoneCastle', 'Cash management accounts.', 'https://polleywealth.advisor.cash/', 'Sign in'],
        ['MaxMyInterest', 'High-yield savings.', 'https://www.maxmyinterest.com/users/sign_in', 'Sign in'],
        ['IFI High Yield Savings', 'Polley Wealth IFI high-yield savings.', 'https://polleywealth.ifi.network/', 'Sign in'],
      ]),
    }),

    section({
      tone: 'stone',
      body: note('Keep your sign-in details private.', `Never share your passwords or sign-in codes by email, text or phone. If something looks unfamiliar, or you need help signing in, call the office at <a href="tel:${SITE.tel}">${SITE.phone}</a>, Monday to Thursday 9 to 5 and Friday 9 to 4.`, link('Contact the firm', '/contact')),
    }),
  ].join('\n'),
  cta: { title: 'Need help with <em>an account?</em>', text: 'Our team can walk you through any portal by phone or video.', primary: ['Contact us', '/contact'] },
};
