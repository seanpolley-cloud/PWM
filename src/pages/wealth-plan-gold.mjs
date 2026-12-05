import { hero, section, ledger, facts, note, index, btn, link } from '../ui.mjs';
import { SITE } from '../site.mjs';

const START = `mailto:${SITE.email}?subject=${encodeURIComponent('Wealth Plan Gold')}`;

export default {
  slug: 'wealth-plan-gold',
  section: 'services',
  title: 'Wealth Plan Gold',
  description: 'Wealth Plan Gold is a one-time, comprehensive wealth management plan from Polley Wealth Management, with short- and long-term goals and the strategies to reach them.',
  body: [
    hero({
      crumb: ['Financial Plans', '/financial-plans'],
      eyebrow: 'Wealth Plan Gold',
      title: 'Wealth Plan Gold. <em>A one-time plan, complete.</em>',
      lede: 'A comprehensive financial planning engagement that identifies your short- and long-term goals, then sets out the tasks and strategies to reach them.',
      actions: btn('Get started', START) + link('Book a call', SITE.book),
    }),

    section({
      n: 1, eyebrow: 'At a glance',
      body: facts([['Engagement', 'One-time plan'], ['Investment', 'From $10,000'], ['Prepared by', 'Our advisors'], ['You receive', 'Goals, tasks and strategies']]),
    }),

    section({
      n: 2, tone: 'dark', eyebrow: 'What the plan covers',
      title: 'From goals <em>to action.</em>',
      body: ledger([
        ['Your goals, defined', 'We identify what matters in the next few years and over the long term, and put a measurable shape on each goal.'],
        ['Actionable tasks', 'Each goal comes with clear next steps, so the plan leads to decisions rather than a report on a shelf.'],
        ['Investment strategies', 'Recommendations for effective investment strategy, aligned with your goals, timeline and appetite for risk.'],
        ['One complete picture', 'The plan brings your financial life together in one place, so you can see how each decision affects the rest.'],
      ]),
    }),

    section({
      n: 3, tone: 'stone', eyebrow: 'Get started',
      body: `<div class="offset">${note('Begin your Wealth Plan Gold', `Email our office and we will arrange an introductory conversation and the information we need to begin. You can also call <a href="tel:${SITE.tel}">${SITE.phone}</a>.`, btn('Email to get started', START) + link('Book a call', SITE.book))}</div>`,
    }),

    section({
      eyebrow: 'Compare',
      title: 'Other ways <em>to plan.</em>',
      body: index([['Financial Plans', '/financial-plans'], ['Private Client', '/private-client'], ['Planning Process', '/planning-process'], ['Portfolio Management', '/portfolio-management']]),
    }),
  ].join('\n'),
  cta: { title: 'A complete plan <em>starts with a conversation.</em>', primary: ['Get started', START], secondary: ['Book a call online', SITE.book] },
};
