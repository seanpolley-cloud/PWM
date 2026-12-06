import { btn, link } from '../ui.mjs';

// Third-party notice shown before a visitor leaves for Schwab. Wording kept from the firm's existing notice.
export const SCHWAB = 'https://client.schwab.com/Login/SignOn/CustomerCenterLogin.aspx?&kc=y&sim=y';

export default () => ({
  slug: 'important-notice',
  title: 'Important Notice',
  description: 'You are leaving the Polley Wealth Management website for the Charles Schwab & Co., Inc. website.',
  noindex: true,
  cta: false,
  body: `<section class="phero lost notice"><div class="wrap">
  <p class="eyebrow rise">Important notice</p>
  <div class="phero__grid">
    <h1 class="rise" style="--d:.1s">You are leaving <em>Polley Wealth Management.</em></h1>
    <div class="phero__side rise" style="--d:.25s">
      <p class="phero__lede">You will be redirected to the Charles Schwab &amp; Co., Inc. (“Schwab”) website.</p>
      <div class="phero__actions">${btn('Continue to Schwab', SCHWAB)}${link('Go back', '/client-portals')}</div>
    </div>
  </div>
  <div class="notice__text rise" style="--d:.35s">
    <p>Schwab, a registered broker-dealer, operates independently and is not affiliated with Polley Wealth Management or any of the advisor(s) listed on this site. Polley Wealth Management is an independently owned and operated firm.</p>
    <p>It’s important to note that Schwab does not endorse or recommend the investment strategy of any advisor, regardless of any referrals or recommendations. Schwab has service agreements with Polley Wealth Management to support your account, but Schwab does not review the Polley Wealth Management website(s) and makes no claims regarding the information contained within them. The content on the Polley Wealth Management website should not be construed as a recommendation by Schwab or a solicitation for any securities transaction.</p>
    <p>Charles Schwab offers a variety of resources for developing an effective investment strategy. For personalized guidance, consider reaching out to Polley Wealth Management, which can help tailor your investment approach to meet your financial goals.</p>
  </div>
</div></section>`,
});
