import { hero, section, quote, fieldsForm, details } from '../ui.mjs';
import { SITE } from '../site.mjs';

export default {
  slug: 'ambassadors',
  section: 'firm',
  title: 'Ambassadors',
  description: 'Introduce a friend, family member or colleague to Polley Wealth Management. Your referral is one of the greatest compliments we can receive.',
  body: [
    hero({
      eyebrow: 'Polley Wealth Management Ambassadors',
      title: 'Your referral is <em>the greatest compliment.</em>',
      lede: 'Introducing your friends, family or co-workers is one of the greatest compliments we can receive. Thank you for trusting us with the people who matter to you.',
    }),

    `<section class="sec stone">
  <div class="wrap contact__grid refer">
    <div>
      <p class="eyebrow"><b>I.</b> Make an introduction</p>
      <h2 data-reveal>Tell us who <em>we may help.</em></h2>
      <div class="intro" data-reveal><p>Share their details and yours, and we will take it from there.</p></div>
    </div>
    ${fieldsForm({
      subject: 'Ambassador referral',
      label: 'Send the introduction',
      fields: [
        [['Their name', 'name', 'text', true], ['Their phone', 'phone', 'tel']],
        ['Their email', 'email', 'email', true],
        [['Referred by (your name)', 'referred_by', 'text', true], ['Your phone', 'referrer_phone', 'tel']],
        ['Your email', 'referrer_email', 'email', true],
      ],
      note: 'Your email app opens with the introduction addressed to our office. Press send to deliver it.',
    })}
  </div>
</section>`,

    section({
      n: 2,
      body: quote('We appreciate you for being an advocate of ours, and thank you dearly for introducing us to people <em>you believe we can help serve, now and in the future.</em>', SITE.name),
    }),

    `<section class="sec dark"><div class="wrap">
  <p class="eyebrow eyebrow--light"><b>III.</b> Prefer to call?</p>
  ${details()}
</div></section>`,
  ].join('\n'),
  cta: false,
};
