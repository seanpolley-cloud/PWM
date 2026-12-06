import { hero, section, prose, cols, bullets, split, facts, note, link, btn } from '../ui.mjs';
import { SITE } from '../site.mjs';

const CAL = 'https://calendly.com/greg-kite';

export default () => ({
  slug: 'greg-kite',
  section: 'firm',
  title: 'Greg Kite, Senior Wealth Advisor',
  description: 'Greg Kite is a Senior Wealth Advisor at Polley Wealth Management, with over 15 years in wealth management after an NBA career with the Boston Celtics and Orlando Magic.',
  body: [
    hero({
      crumb: ['Firm', '/our-firm'],
      eyebrow: 'Senior Wealth Advisor',
      title: 'Greg Kite, <em>senior wealth advisor.</em>',
      lede: 'Over 15 years in wealth management, and a fiduciary who takes pride in making complex financial planning clear for clients of every age.',
      actions: btn('Schedule with Greg', CAL) + link(SITE.phone, `tel:${SITE.tel}`),
    }),

    section({
      body: split({
        image: '/img/greg.webp',
        alt: 'Greg Kite',
        portrait: true,
        eyebrow: '<b>I.</b> About Greg',
        title: 'Building wealth, <em>and protecting it.</em>',
        body: [
          'Greg Kite brings over 15 years of wealth management experience to his role as Senior Wealth Advisor with Polley Wealth Management. He has held positions with respected firms including Transamerica Financial Advisors and Innovation Partners, and served as partner and co-founder of Global Asset Management Group.',
          'As a fiduciary, Greg is committed to his clients’ best interests and specializes in wealth building and protection strategies. He believes strongly in financial literacy, and his approach pairs a passion for continuous learning with a dedication to helping clients reach their goals, reduce stress and gain confidence in their financial future.',
        ],
      }),
    }),

    section({
      tone: 'stone',
      body: facts([
        ['Wealth management', 'Over 15 years'],
        ['NBA Draft', '1983, first round, 21st pick'],
        ['Championships', '1984 and 1986, Boston Celtics'],
        ['Education', 'B.S. Exercise Science, Brigham Young University'],
      ]),
    }),

    section({
      n: 2, tone: 'dark', eyebrow: 'Professional athletics',
      title: 'A career that began <em>with the Boston Celtics.</em>',
      intro: 'Greg’s professional journey began in 1983, when the Boston Celtics selected him with the 21st pick in the first round of the NBA Draft. With the Celtics he appeared in four consecutive NBA Finals and won championships in 1984 and 1986.',
      body: bullets([
        'Boston Celtics',
        'Los Angeles Clippers',
        'Charlotte Hornets',
        'Sacramento Kings',
        'Orlando Magic, 1990 to 1994',
      ], { split: true }),
    }),

    section({
      n: 3, eyebrow: 'Educational leadership',
      title: 'A lasting commitment <em>to education.</em>',
      body: prose([
        'In 1996, Greg and his wife Jenny founded Pathways Private School, inspired by their shared commitment to education. The school now serves over 200 students from age 3 through 12th grade at its south Orlando campus.',
        'Alongside the school, they established The Gift of Learning Foundation, a non-profit organization that supports educational initiatives. Greg continues to serve the school as both an officer and a board member.',
      ]),
    }),

    section({
      n: 4, tone: 'stone', eyebrow: 'Personal',
      title: 'Orlando has been home <em>since 1983.</em>',
      body: cols(
        'A native of Houston, Texas, Greg earned his Bachelor of Science in Exercise Science from Brigham Young University. He is an active member of The Church of Jesus Christ of Latter-day Saints in Orlando, Florida, where he has served in various volunteer ministry roles throughout his life.',
        'Greg met his wife Jenny, an Orlando native, while they were at BYU. The couple has called the Orlando area home since 1983, where they raised 10 children and now enjoy 20 grandchildren.'
      ),
    }),

    section({
      body: `<div class="grid grid--2">${note('Financial education classes', 'A new class is coming soon. Call the office to hear when sign-up opens.', link(SITE.phone, `tel:${SITE.tel}`))}${note('Current clients', 'Sign in to your accounts and financial dashboard.', link('Client portals', '/client-portals'))}</div>`,
    }),
  ].join('\n'),
  cta: { title: 'Begin a conversation <em>with Greg Kite.</em>', primary: ['Schedule with Greg', CAL], secondary: [SITE.phone, `tel:${SITE.tel}`] },
});
