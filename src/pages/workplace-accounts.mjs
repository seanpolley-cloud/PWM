import { hero, section, facts, steps, note, link, btn } from '../ui.mjs';
import { SITE } from '../site.mjs';

export default () => ({
  slug: 'workplace-accounts',
  section: 'services',
  title: 'Workplace Accounts',
  description: 'Your 401(k), 403(b), 457 or 401(a) plan may already be approved for professional investment management. Polley Wealth Management can help you find out.',
  body: [
    hero({
      crumb: ['Services', '/#services'],
      eyebrow: 'Workplace Accounts',
      title: 'Your workplace plan, <em>professionally managed.</em>',
      lede: 'Your workplace retirement account may already be approved for professional investment management. We can help you find out, and put it to work alongside the rest of your plan.',
      actions: btn('Ask about your plan', '/contact') + link('Watch the video', '#video'),
    }),

    section({
      n: 1, tone: 'stone', eyebrow: 'Eligible plans',
      title: 'The account you already have <em>may qualify.</em>',
      intro: 'Many employer plans allow an outside advisor to manage the investments inside the account. Whether yours does depends on the plan itself, so the first step is simply to check.',
      body: facts([
        ['Private sector', '401(k)'],
        ['Nonprofit and education', '403(b)'],
        ['Government', '457'],
        ['Employer contribution', '401(a)'],
      ]),
    }),

    section({
      n: 2, eyebrow: 'How it works',
      title: 'Three steps <em>to a clear answer.</em>',
      body: `<ol class="ledger">
        <li data-reveal><div><span class="ledger__n">01</span><h3>Watch the short video</h3><div class="ledger__t"><p>A few minutes on how your 401(k), 403(b), 457 or 401(a) can be professionally managed.</p></div></div></li>
        <li data-reveal><div><span class="ledger__n">02</span><h3>Tell us about your plan</h3><div class="ledger__t"><p>Share the type of account you hold and who your employer works with. A phone or video call is fine, whichever suits you.</p></div></div></li>
        <li data-reveal><div><span class="ledger__n">03</span><h3>We check what is possible</h3><div class="ledger__t"><p>We confirm whether your plan is approved for professional investment management and explain what that would mean for you.</p></div></div></li>
      </ol>`,
    }),

    section({
      n: 3, tone: 'stone', id: 'video', eyebrow: 'Watch',
      title: 'Managed workplace <em>retirement accounts.</em>',
      intro: 'A short video about your current workplace retirement account: 401(k), 403(b), 457 or 401(a).',
      body: `<div class="video" data-reveal><iframe src="https://player.vimeo.com/video/742417070?h=8aeb10d98f&dnt=1&title=0&byline=0&portrait=0" title="Managed Workplace Retirement Accounts" loading="lazy" allow="fullscreen; picture-in-picture" allowfullscreen></iframe></div>`,
    }),
  ].join('\n'),
  cta: { title: 'Let’s see what your plan <em>allows.</em>', text: 'Contact us today and we will look at your workplace account together.', secondary: ['Book a time online', SITE.book] },
});
