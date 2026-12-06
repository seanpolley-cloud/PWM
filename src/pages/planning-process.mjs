import { hero, section, steps, quote, index, link, btn } from '../ui.mjs';

export default () => ({
  slug: 'planning-process',
  section: 'firm',
  title: 'Planning Process',
  description: 'The Polley Wealth Management proactive planning process: six steps, from discovery to regular meetings, that make us your partner in planning.',
  body: [
    hero({
      crumb: ['Firm', '/our-firm'],
      eyebrow: 'Planning Process',
      title: 'Our proactive process. <em>Your partner in planning.</em>',
      lede: 'We combine proactivity with a process. Six steps that begin with discovery and continue through regular meetings, for as long as we work together.',
      actions: btn('Schedule a conversation', '/contact') + link('Read the FAQs', '/faqs'),
    }),

    section({
      n: 1, eyebrow: 'The process',
      title: 'Six steps, <em>one ongoing relationship.</em>',
      body: steps([
        ['Starts with', 'Discovery and diagnostic', 'We begin by understanding your whole financial picture: your goals, your values and the risks you face.'],
        ['Clarifies', 'Goals, direction and vision', 'Together we set clear priorities, so every recommendation answers to what matters most to you.'],
        ['Works to build', 'Proactive plans', 'We design one coordinated strategy across investments, taxes, risk, estate and business interests.'],
        ['Gives access to', 'Best-in-class expertise', 'Institutional managers and specialists in tax, estate and business planning, working alongside your CPA and attorney.'],
        ['Leads to', 'Action and implementation', 'A plan matters once it is in place. We help you put each recommendation into practice.'],
        ['Sustained through', 'Regular meetings', 'We review progress and adjust the plan as your life, the markets and the tax laws change.'],
      ]),
    }),

    section({
      tone: 'dark',
      body: quote('We walk with you throughout <em>the proactive planning journey.</em>', 'Polley Wealth Management'),
    }),

    section({
      n: 2, tone: 'stone', eyebrow: 'Where it leads',
      title: 'Services the plan <em>may call for.</em>',
      body: index([
        ['Private Client', '/private-client'],
        ['Financial Plans', '/financial-plans'],
        ['Portfolio Management', '/portfolio-management'],
        ['Polley Family Office', '/polley-family-office'],
      ]),
    }),
  ].join('\n'),
});
