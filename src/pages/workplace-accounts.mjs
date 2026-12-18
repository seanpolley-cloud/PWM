import { hero, section, facts, grid, link, btn } from '../ui.mjs';
import { SITE } from '../site.mjs';

// For employees: we manage the investments in their own workplace retirement account,
// where their employer's plan allows it. The employer's plan itself does not change.
export default () => ({
  slug: 'workplace-accounts',
  section: 'services',
  title: 'Workplace Accounts',
  description: 'If your employer allows it, Polley Wealth Management can manage the investments in your own 401(k), 403(b), 457 or 401(a), with no change to your company’s plan.',
  body: [
    hero({
      crumb: ['Services', '/#services'],
      eyebrow: 'Workplace Accounts',
      title: 'Your 401(k), <em>managed for you.</em>',
      lede: 'If your employer allows it, we can manage the investments in your own 401(k) or other workplace retirement account. Your company’s plan stays exactly as it is.',
      actions: btn('Ask about your account', '/contact') + link('Watch the video', '#video'),
    }),

    section({
      n: 1, tone: 'stone', eyebrow: 'Who it is for',
      title: 'For the employee <em>saving in the plan.</em>',
      intro: 'This service is for individual employees. Your employer does not change its retirement plan, its provider or its fund lineup. Where the company allows an outside advisor to manage individual accounts, we manage yours.',
      body: grid([
        ['Your employer’s plan stays the same', 'The company keeps its plan, its provider and its investment menu. Nothing changes on the employer’s side.'],
        ['Your account stays where it is', 'Your savings remain in your workplace account with your plan’s provider, and you keep contributing through payroll as you do today.'],
        ['We manage the investments', 'We select and adjust the investments in your account from the options your plan offers, in line with your goals and your tolerance for risk.'],
        ['One plan for everything you own', 'Your workplace account is managed alongside your other investments, so your whole retirement picture works together.'],
      ], { cols: 2 }),
    }),

    section({
      n: 2, eyebrow: 'Eligible accounts',
      title: 'The account you already have <em>may qualify.</em>',
      intro: 'Whether we can manage your account depends on what your employer’s plan allows, so the first step is simply to check.',
      body: facts([
        ['Private sector', '401(k)'],
        ['Nonprofit and education', '403(b)'],
        ['Government', '457'],
        ['Employer contribution', '401(a)'],
      ]),
    }),

    section({
      n: 3, tone: 'stone', eyebrow: 'How it works',
      title: 'Three steps <em>to a clear answer.</em>',
      body: `<ol class="ledger">
        <li data-reveal><div><span class="ledger__n">01</span><h3>Tell us about your account</h3><div class="ledger__t"><p>Share the type of account you hold, who your employer is and which company runs the plan. A phone or video call is fine, whichever suits you.</p></div></div></li>
        <li data-reveal><div><span class="ledger__n">02</span><h3>We check what your plan allows</h3><div class="ledger__t"><p>We confirm whether your employer’s plan lets an outside advisor manage individual accounts. You do not need to ask your employer to change anything.</p></div></div></li>
        <li data-reveal><div><span class="ledger__n">03</span><h3>We manage it with the rest of your plan</h3><div class="ledger__t"><p>If you decide to go ahead, we manage the investments in your account and review them with you alongside your other goals.</p></div></div></li>
      </ol>`,
    }),

    section({
      n: 4, id: 'video', eyebrow: 'Watch',
      title: 'Managed workplace <em>retirement accounts.</em>',
      intro: 'A short video on how your current 401(k), 403(b), 457 or 401(a) can be professionally managed.',
      body: `<div class="video" data-reveal><iframe src="https://player.vimeo.com/video/742417070?h=8aeb10d98f&dnt=1&title=0&byline=0&portrait=0" title="Managed Workplace Retirement Accounts" loading="lazy" allow="fullscreen; picture-in-picture" allowfullscreen></iframe></div>`,
    }),
  ].join('\n'),
  cta: { title: 'Let’s see what your plan <em>allows.</em>', text: 'Tell us where your workplace account is held and we will check whether we can manage it for you.', secondary: ['Book a time online', SITE.book] },
});
