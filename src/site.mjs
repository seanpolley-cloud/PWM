// Shared facts and navigation for every page.
// DEFAULTS are the built-in values. The admin panel stores changes in the database, and applySettings() merges them
// into SITE before each page is rendered, so every page reads the current values.
export const DEFAULTS = {
  name: 'Polley Wealth Management',
  origin: 'https://polleywealth.com',
  email: 'info@polleywealth.com',
  phone: '407.337.1085',
  address: ['250 N. Orange Ave., Suite 1116', 'Orlando, Florida 32801'],
  hours: [['Monday to Thursday', '9 am to 5 pm'], ['Friday', '9 am to 4 pm'], ['Saturday and Sunday', 'Closed']],
  book: 'https://findash.ai/book/polley-wealth-management',
  social: [
    ['LinkedIn', 'https://www.linkedin.com/company/polleywealth/'],
    ['YouTube', 'https://www.youtube.com/@polleywealth'],
    ['Instagram', 'https://www.instagram.com/polleywealth/'],
    ['Facebook', 'https://www.facebook.com/PolleyWealth'],
    ['X', 'https://www.x.com/PolleyWealth'],
  ],
  blurb: 'Independent, fiduciary private wealth management for successful professionals, business owners and families.',
  legal: 'Services are offered through Polley Wealth Management LLC, a Registered Investment Adviser and independent financial advisory firm headquartered in Orlando, Florida. Registration does not imply a certain level of skill or training. See the <a href="/disclosure">full disclosure</a>.',
  docs: [
    ['PWM Privacy Policy', '/docs/privacy-policy.pdf'],
    ['PWM ADV 2A 2.2.2026', '/docs/adv-part-2a.pdf'],
    ['Polley ADV Part 2B 1.29.2026', '/docs/adv-part-2b-polley.pdf'],
    ['Kite ADV Part 2B 1.29.2026', '/docs/adv-part-2b-kite.pdf'],
  ],
  banner: { on: false, text: '', label: '', href: '' },
  analytics: '',
};

export const SITE = {};

/* Merge saved settings over the defaults. Called before each render; rendering is synchronous, so requests never mix. */
export function applySettings(saved = {}) {
  for (const k of Object.keys(SITE)) delete SITE[k];
  Object.assign(SITE, structuredClone(DEFAULTS));
  for (const [k, v] of Object.entries(saved)) if (k in DEFAULTS && v !== null && v !== undefined) SITE[k] = v;
  SITE.tel = '+1' + String(SITE.phone).replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '');
  return SITE;
}
applySettings();

export const NAV = [
  { label: 'Firm', key: 'firm', items: [
    ['Our Firm', '/our-firm', 'Independent, fiduciary and client-first'],
    ['Planning Process', '/planning-process', 'Six steps, one ongoing relationship'],
    ['Sean Polley', '/sean-polley', 'Founder, Private Wealth Manager'],
    ['Greg Kite', '/greg-kite', 'Senior Wealth Advisor'],
    ['Careers', '/careers', 'Join the firm'],
  ] },
  { label: 'Clients', key: 'clients', items: [
    ['Business Owners', '/business-owners', 'Succession, protection and tax planning'],
    ['Physicians', '/physicians', 'For a career that starts late and earns fast'],
    ['Attorneys', '/attorneys', 'One strategy for practice and family'],
    ['Professional Athletes', '/professional-athletes', 'Wealth that outlasts the career'],
  ] },
  { label: 'Services', key: 'services', wide: true, items: [
    ['Private Client', '/private-client', 'Life-focused wealth planning'],
    ['Portfolio Management', '/portfolio-management', 'Institutional, tax-aware investing'],
    ['Private Banking', '/private-banking', 'Cash, lending and liquidity'],
    ['Polley Family Office', '/polley-family-office', 'A separate firm, through Private Client'],
    ['Financial Plans', '/financial-plans', 'A plan you can act on'],
    ['Workplace Accounts', '/workplace-accounts', 'Retirement plans for employers'],
    ['Faith-Based Investing', '/faith-based-investing', 'Portfolios aligned with belief'],
    ['Crypto Portfolios', '/crypto-portfolios', 'Digital assets, professionally managed'],
    ['Robo Portfolios', '/robo-portfolios', 'Automated investing with an advisor'],
  ] },
  { label: 'Insights', key: 'insights', items: [
    ['Inside Wealth Blog', '/blog', 'Perspective from the advisors'],
    ['Seminars On Call', '/seminars-on-call', 'Watch on your schedule'],
    ['FAQs', '/faqs', 'Straight answers to common questions'],
  ] },
];

export const FOOT = [
  ['Firm', [['Our Firm', '/our-firm'], ['Planning Process', '/planning-process'], ['Sean Polley', '/sean-polley'], ['Greg Kite', '/greg-kite'], ['Orlando Private Wealth', '/orlando-private-wealth'], ['Ambassadors', '/ambassadors'], ['Careers', '/careers'], ['Contact', '/contact']]],
  ['Clients', [['Business Owners', '/business-owners'], ['Physicians', '/physicians'], ['Attorneys', '/attorneys'], ['Professional Athletes', '/professional-athletes']]],
  ['Services', [['Private Client', '/private-client'], ['Portfolio Management', '/portfolio-management'], ['Private Banking', '/private-banking'], ['Polley Family Office', '/polley-family-office'], ['Financial Plans', '/financial-plans'], ['Workplace Accounts', '/workplace-accounts'], ['Faith-Based Investing', '/faith-based-investing'], ['Crypto Portfolios', '/crypto-portfolios'], ['Robo Portfolios', '/robo-portfolios']]],
  ['Resources', [['Inside Wealth Blog', '/blog'], ['Seminars On Call', '/seminars-on-call'], ['FAQs', '/faqs'], ['Client Portals', '/client-portals'], ['Disclosure', '/disclosure']]],
];
