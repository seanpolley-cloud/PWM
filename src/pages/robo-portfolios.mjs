import { hero, section, grid, tiles, note, btn, link } from '../ui.mjs';

const START = 'https://wwws.betterment.com/polley-wealth-management-llc/app/goal_selection/?advisor_token=ehZ_n9PmJ9k';
const LOGIN = 'https://clients.betterment.com/polley-wealth-management-llc/app/login';

export default () => ({
  slug: 'robo-portfolios',
  section: 'services',
  title: 'Robo Portfolios',
  description: 'Polley Wealth Management Robo Portfolios: an automated investing platform with low-cost portfolios, a clear dashboard and assets custodied at Betterment.',
  body: [
    hero({
      crumb: ['Services', '/#services'],
      eyebrow: 'Robo Portfolios',
      title: 'Automated investing, <em>with an advisor behind it.</em>',
      lede: 'Robo Portfolios uses the latest robo-advisor technology to deliver a better client experience: an automated investing platform designed to help you reach your financial goals.',
      actions: btn('Get started', START) + link('Client log in', LOGIN),
    }),

    section({
      n: 1, eyebrow: 'What you get',
      title: 'Six things <em>working for you.</em>',
      body: grid([
        ['Individualized portfolio', 'Low-cost robo-advisor portfolios designed around your specific objectives.'],
        ['An easy dashboard', 'A simple, intuitive client interface, including performance reporting.'],
        ['Notifications', 'Live updates on your financial goals and progress reporting.'],
        ['Expert advice', 'Regular electronic communication from Polley Wealth Management.'],
        ['Automation', 'Automated management of your investment portfolio.'],
        ['Secure custody', 'Assets are custodied at Betterment.'],
      ]),
    }),

    section({
      n: 2, tone: 'stone', eyebrow: 'Begin',
      title: 'Getting started <em>is easy.</em>',
      body: tiles([
        ['Open an account', 'Choose your goals and set up your Robo Portfolio online.', START, 'Start here'],
        ['Client portal', 'Already a Robo Portfolios client? Sign in to your account at Betterment.', LOGIN, 'Log in'],
      ], { cols: 2 }),
    }),

    section({
      body: note('Looking to work with a personal advisor?', 'Our private client memberships pair you with an advisor for planning and portfolio management across your whole financial life.', link('Explore Polley Private Client', '/private-client')),
    }),
  ].join('\n'),
});
