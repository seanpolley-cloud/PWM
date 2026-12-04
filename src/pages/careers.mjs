import { hero, section, grid, note, link, btn } from '../ui.mjs';
import { SITE } from '../site.mjs';

export default {
  slug: 'careers',
  section: 'firm',
  title: 'Careers',
  description: 'Wealth management careers at Polley Wealth Management, for those starting out and for experienced financial advisors.',
  body: [
    hero({
      crumb: ['Firm', '/our-firm'],
      eyebrow: 'Careers',
      title: 'Be independent, <em>not alone.</em>',
      lede: 'We are on a mission to give everyone confidence in their financial future. If you have a passion for working with people, we would like to hear from you.',
      actions: btn('Send your resume', 'mailto:info@polleywealth.com?subject=Careers') + link('Call the office', `tel:${SITE.tel}`),
    }),

    section({
      n: 1, eyebrow: 'Opportunities',
      title: 'Two ways <em>to join the firm.</em>',
      body: grid([
        ['Starting out in your career', ['There is no better way to discover how passionate you are about making a difference in people’s lives than a career in finance at Polley Wealth Management.',
          'For interns, recent graduates and career changers who want to become top financial advisors.']],
        ['Experienced financial professional', ['Are you an experienced financial advisor with a Series 65 or Series 66 license? Looking for a firm with access to best-in-class products and services that always puts clients first?',
          'Let’s discuss whether Polley Wealth Management is the firm you have been looking for.']],
      ], { cols: 2 }),
    }),

    section({
      n: 2, tone: 'stone', eyebrow: 'How to apply',
      title: 'Send us <em>your resume.</em>',
      body: `<div class="grid grid--2">${note('New to wealth management', 'Send your resume and write Internship, New Graduate or Career Changer in the subject line.', link('Email your resume', 'mailto:info@polleywealth.com?subject=Internship%20%2F%20New%20Graduate%20%2F%20Career%20Changer'))}${note('Experienced advisors', 'Send your resume and write Experienced Advisor in the subject line.', link('Email your resume', 'mailto:info@polleywealth.com?subject=Experienced%20Advisor'))}</div>`,
    }),
  ].join('\n'),
  cta: { title: 'Questions about <em>a career with us?</em>', text: 'Call the office and we will be glad to talk.', primary: ['Contact the firm', '/contact'], secondary: [SITE.phone, `tel:${SITE.tel}`] },
};
