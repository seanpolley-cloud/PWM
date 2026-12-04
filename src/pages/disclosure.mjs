import { hero, section, prose, tiles } from '../ui.mjs';

// Legal text reproduced verbatim from the firm's existing disclosure page. Do not reword.
const DOCS = '/docs/';

export default {
  slug: 'disclosure',
  title: 'Disclosures',
  description: 'Polley Wealth Management disclosures: custodian protections, Form ADV, privacy policy and website disclosure.',
  cta: false,
  body: [
    hero({
      eyebrow: 'Disclosure',
      title: 'Polley Wealth Management <em>disclosures.</em>',
      lede: 'Custodian protections, our Form ADV brochures, our privacy policy and the terms that apply to this website.',
    }),

    section({
      n: 1, eyebrow: 'Custodians',
      body: `<div class="offset">${prose([
        '<h3>Schwab Advisor Services</h3>',
        '<ul><li>Protection for securities and cash by the Securities Investor Protection Corporation (SIPC): Accounts of Charles Schwab &amp; Co., Inc. (including those held by clients of investment advisors with Schwab Institutional®) are insured by SIPC for securities and cash in the event of broker-dealer failure.</li><li>SIPC provides up to $500,000 of protection for brokerage accounts held in each separate capacity (e.g., joint tenant or sole owner), with a limit of $250,000 for claims of uninvested cash balances.</li></ul>',
        'Additional brokerage insurance—in addition to SIPC protection—is provided to Charles Schwab &amp; Co., Inc. accounts through underwriters in London. Schwab’s coverage with Lloyd\'s of London and other London insurers, combined with SIPC coverage, provides protection of securities and cash up to an aggregate of $600 million, and is limited to a combined return to any customer from a Trustee, SIPC, and London insurers of $150 million, including cash of up to $1,150,000. This additional protection becomes available in the event that SIPC limits are exhausted.',
        '<h3>Fidelity</h3>',
        'By accessing this site, you agree that your access and usage are subject to agreements with Fidelity Brokerage Services LLC and National Financial Services LLC, as well as the <a href="https://www.wealthscape.com/wscontent/common/logininfo/TOU_RIA.html" target="_blank" rel="noopener">Terms of Use</a> for this site, and you consent to the use of cookies as described in the <a href="https://institutional.fidelity.com/app/literature/item/9909016.html" target="_blank" rel="noopener">Privacy Policy</a>.',
        'You are accessing a broker-dealer\'s website provided to you by Fidelity Institutional<sup>SM</sup> on behalf of your broker-dealer. Use of this website involves the electronic transmission of personal financial information and such use constitutes consent to transmission of this information. Such consent is effective at all times when using this website. Once signed in, you may be directed to websites of third parties which may not be under the control of your broker-dealer.',
        '<h3>Altruist</h3>',
        'Altruist Financial LLC is a member of the Securities Investor Protection Corporation (SIPC), which means securities held in your brokerage account are protected up to $500,000 (including $250,000 for claims for cash). Explanatory brochure available upon request or at <a href="https://www.sipc.org/" target="_blank" rel="noopener">www.sipc.org</a>. We also participate in a bank sweep program, which means cash held in your brokerage account earns interest and becomes eligible for Federal Deposit Insurance Corporation (FDIC) Insurance up to $250,000 through an overnight cash sweep program where it is swept to FDIC member institutions. Cash balances are not eligible for FDIC insurance until they are swept to a member FDIC institution(s), and cash balances are not eligible for SIPC protection after being swept to a sweep program bank(s). This is to say that cash balances at any given time are covered by one type of protection or insurance or the other, but never both. Neither Altruist Financial LLC nor any of its affiliates is a bank.',
      ])}</div>`,
    }),

    section({
      n: 2, tone: 'stone', eyebrow: 'Documents',
      title: 'Form ADV and <em>privacy policy.</em>',
      body: tiles([
        ['PWM Privacy Policy', 'PDF', `${DOCS}privacy-policy.pdf`, 'Download'],
        ['PWM ADV 2A 2.2.2026', 'PDF', `${DOCS}adv-part-2a.pdf`, 'Download'],
        ['Polley ADV Part 2B 1.29.2026', 'PDF', `${DOCS}adv-part-2b-polley.pdf`, 'Download'],
        ['Kite ADV Part 2B 1.29.2026', 'PDF', `${DOCS}adv-part-2b-kite.pdf`, 'Download'],
      ], { cols: 4 }),
    }),

    section({
      n: 3, eyebrow: 'Website',
      body: `<div class="offset">${prose([
        '<h3>Website Disclosure</h3>',
        'The information on this site is provided “AS IS” and without warranties of any kind either express or implied. To the fullest extent permissible pursuant to applicable laws, Polley Wealth Management LLC (referred to as "PWM") disclaims all warranties, express or implied, including, but not limited to, implied warranties of merchantability, non-infringement and suitability for a particular purpose. PWM does not warrant that the information will be free from error. None of the information provided on this website is intended as investment, tax, accounting or legal advice, as an offer or solicitation of an offer to buy or sell, or as an endorsement of any company, security, fund, or other securities or non-securities offering. The information should not be relied upon for purposes of transacting securities or other investments. Your use of the information is at your sole risk. Under no circumstances shall PWM be liable for any direct, indirect, special or consequential damages that result from the use of, or the inability to use, the materials in this site, even if PWM or a PWM authorized representative has been advised of the possibility of such damages. In no event shall Polley Wealth Management LLC have any liability to you for damages, losses and causes of action for accessing this site. Information on this website should not be considered a solicitation to buy, an offer to sell, or a recommendation of any security in any jurisdiction where such offer, solicitation, or recommendation would be unlawful or unauthorized.',
      ])}</div>`,
    }),
  ].join('\n'),
};
