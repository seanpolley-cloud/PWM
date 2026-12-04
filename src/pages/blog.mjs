import { hero, section, tiles, quote, note, link, btn } from '../ui.mjs';

const QUIZ = 'https://myfiveminute.azurewebsites.net/quiz/selected/seanpolley/?q=';

export default {
  slug: 'blog',
  section: 'insights',
  title: 'Inside Wealth',
  description: 'Inside Wealth from Polley Wealth Management: five-minute assessments, a free retirement ebook and short seminars on key planning topics.',
  body: [
    hero({
      eyebrow: 'Inside Wealth',
      title: 'Inside Wealth. <em>Perspective from the advisors.</em>',
      lede: 'Tools, short assessments and seminars from Polley Wealth Management, to help you see where you stand before we ever meet.',
      actions: btn('Take the 5-minute assessment', 'https://myfiveminute.azurewebsites.net/quiz/SelectQuiz/seanpolley') + link('Watch Seminars On Call', '/seminars-on-call'),
    }),

    section({
      n: 1, eyebrow: 'The 5-minute solution',
      title: 'Not sure yet? <em>Give it five minutes.</em>',
      body: `${quote('If you are still uncertain about working together, I have a simple solution that takes only five minutes. <em>Afterward you will know whether there is a strong foundation to continue our conversation.</em>', 'Sean Polley, Founder')}<div class="actions" style="justify-content:center">${btn('Start the assessment', 'https://myfiveminute.azurewebsites.net/quiz/SelectQuiz/seanpolley')}</div>`,
    }),

    section({
      n: 2, tone: 'stone', eyebrow: 'Assessments',
      title: 'Five-minute assessments, <em>by topic.</em>',
      intro: 'Each one takes about five minutes and shows where your planning stands today.',
      body: tiles([
        ['Wealth management', 'How complete is your overall financial picture?', `${QUIZ}wealthmanagement`, 'Start'],
        ['Retirement analysis', 'Are you on track to retire without running out of money?', `${QUIZ}pre-and-post-retirees`, 'Start'],
        ['Tax planning analysis', 'Where might your plan be paying more tax than it needs to?', `${QUIZ}taxes`, 'Start'],
        ['Estate plan', 'Are your wishes documented and your family protected?', `${QUIZ}estate-planning`, 'Start'],
        ['Business owners', 'How well does your plan account for your business?', `${QUIZ}smallbusinessowners`, 'Start'],
        ['Succession planning', 'Is your business ready for a transition or sale?', `${QUIZ}successionplanning`, 'Start'],
        ['Physicians', 'A check-up for the finances of a medical career.', `${QUIZ}doctors`, 'Start'],
        ['Attorneys', 'One clear view of practice and personal wealth.', `${QUIZ}attorneys`, 'Start'],
      ], { cols: 4 }),
    }),

    section({
      n: 3, eyebrow: 'Free ebook',
      title: 'Reinventing <em>retirement.</em>',
      body: `<div class="offset">${note('Get the free ebook', 'Protect your family, lifestyle and property. Live with the assurance of a predictable income. Grow your assets. Give generously to the people and causes that matter most to you.', link('Download Reinventing Retirement', 'https://polleywealth.reinventingretirementebook.com/'))}</div>`,
    }),

    section({
      n: 4, tone: 'dark', eyebrow: 'Watch',
      title: 'Planning topics, <em>on your schedule.</em>',
      body: tiles([
        ['Seminars On Call', 'Short video seminars on managed money, estate planning, taxes, retirement and more.', '/seminars-on-call', 'Browse seminars'],
        ['Polley Wealth on YouTube', 'Videos and commentary from the advisors.', 'https://www.youtube.com/@polleywealth', 'Watch'],
      ], { cols: 2 }),
    }),
  ].join('\n'),
};
