import { hero, section, faq, link, btn } from '../ui.mjs';
import { SITE } from '../site.mjs';

export default () => ({
  slug: 'faqs',
  section: 'insights',
  title: 'Frequently Asked Questions',
  description: 'Answers to common questions about working with Polley Wealth Management: fiduciary advice, who we serve, minimums, fees and how to get started.',
  body: [
    hero({
      eyebrow: 'FAQs',
      title: 'Straight answers <em>to common questions.</em>',
      lede: `If you can’t find the answer you need, email <a href="mailto:${SITE.email}">${SITE.email}</a> or call the office.`,
      actions: btn('Schedule an introduction', SITE.book) + link(SITE.phone, `tel:${SITE.tel}`),
    }),

    section({
      n: 1, eyebrow: 'Questions',
      body: `<div class="offset">${faq([
        ['What makes Polley Wealth Management different from other financial advisors?',
          'We are not brokers or product salespeople. We are an independent fiduciary, which means we are legally bound to put your best interests first. Our approach goes beyond investments: through our Polley Private Client Service we bring together tax planning, risk management, estate planning and business advisory services.'],
        ['Who do you typically work with?',
          ['We specialize in serving:',
            '<ul><li>Successful professionals and executives</li><li>Doctors, dentists and attorneys who own private practices</li><li>Entrepreneurs and business owners preparing for growth, succession or exit</li><li>Multi-generational families seeking comprehensive wealth preservation</li></ul>',
            'Most of our private clients have $2M or more in investable assets or $300K or more in annual income.']],
        ['What is the Polley Private Client Experience?',
          'It is our proactive, relationship-driven process for affluent and high-net-worth families. It begins with a Life-Focused Discovery™, where we uncover your goals, values and risks. From there we design one consolidated strategy that coordinates investments, tax efficiency, legal structures and wealth transfer planning. You don’t just get advice. You get a full wealth strategy designed to preserve and grow your family’s legacy.'],
        ['What does “fiduciary” mean, and why is it important?',
          'A fiduciary is required by law to act in your best interest at all times. Unlike brokers, who may recommend products that generate commissions, we are fee-based advisors with complete transparency. That means no hidden agendas and no conflicts of interest, only advice aligned with your financial goals.'],
        ['What services do you provide?',
          ['<ul><li><a href="/private-client">Private Client Service</a>, which includes virtual family office access to <a href="/polley-family-office">Polley Family Office</a>, a separate company</li><li><a href="/portfolio-management">Portfolio Management</a></li><li><a href="/private-banking">Private Banking</a></li><li><a href="/workplace-accounts">Workplace Accounts</a></li><li><a href="/faith-based-investing">Faith-Based Investments</a></li></ul>',
            'Polley Family Office’s virtual family office model covers five pillars:',
            '<ul><li><strong>Wealth management:</strong> investment strategy, portfolio construction and retirement planning</li><li><strong>Tax planning:</strong> advanced strategies to minimize lifetime taxes</li><li><strong>Risk mitigation:</strong> asset protection, insurance and liability reduction</li><li><strong>Business advisory:</strong> growth, succession and exit strategies for business owners</li><li><strong>Legal and estate coordination:</strong> structuring trusts, estate planning and wealth transfer</li></ul>']],
        ['Do you coordinate with my CPA and attorney?',
          'Yes. One of the biggest mistakes affluent families make is relying on fragmented advice. We serve as your central point of coordination, so your CPA, attorney and other advisors work together under one strategy instead of in silos.'],
        ['What is your minimum requirement to become a client?',
          'Our services are designed for individuals and families with at least $2M in investable assets or $300K in annual income. For those preparing for liquidity events, exits or an inheritance, we can also provide specialized planning engagements.'],
        ['How do you charge for your services?',
          'We are a fee-based firm. Fees are typically structured as a monthly membership fee, a percentage of assets under management or a flat fee for advanced planning engagements. Because our time and expertise are valuable, we do not offer complimentary plans. We charge for our strategic work, just as your CPA or attorney does.'],
        ['Do you only work with clients in Orlando, Florida?',
          'We are headquartered in Orlando and proudly serve many families across Florida, and we also work with clients nationwide. Our technology lets us provide the same level of access and service wherever you live.'],
        ['How do I get started?',
          ['The first step is a Right Fit introduction call with our founder, Sean Polley. The call helps determine whether there is a mutual fit. From there, qualified families are invited to go deeper with a Discovery and Comprehensive Analysis.',
            `<a href="${SITE.book}" target="_blank" rel="noopener">Schedule your introduction call</a>`]],
      ])}</div>`,
    }),
  ].join('\n'),
  cta: { title: 'Ready for <em>an introduction call?</em>', text: 'A short conversation with Sean Polley to see whether there is a mutual fit.', primary: ['Schedule an introduction', SITE.book], secondary: [SITE.phone, `tel:${SITE.tel}`] },
});
