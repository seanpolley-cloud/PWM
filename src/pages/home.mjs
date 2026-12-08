// Homepage. Sections I to VII are bespoke; the closing invitation uses the shared contact block.
import { form, details } from "../ui.mjs";
import { SITE } from "../site.mjs";
export default () => ({
  slug: "",
  title: "Polley Wealth Management | Independent Private Wealth Management in Orlando",
  description: "Independent, fiduciary private wealth management for successful professionals, business owners and families in Orlando.",
  overlay: true,
  preload: "/img/skyline.webp",
  // Google Business Profile ownership verification.
  head: '<meta name="business-profile-verification" content="ena2G0S2p4qgKA2p4FntlaczqirQQE2XmcinyiyGIns">',
  cta: false,
  body: `<!-- HERO -->
<section class="hero">
  <div class="hero__img" id="heroImg" role="img" aria-label="The Orlando skyline across Lake Eola at golden hour"></div>
  <div class="hero__shade"></div>
  <div class="hero__inner">
    <p class="eyebrow eyebrow--light rise" style="--d:.15s">Orlando <i></i> Independent <i></i> Fiduciary</p>
    <h1 class="rise" style="--d:.25s">Private wealth management <em>for successful professionals and business owners.</em></h1>
    <div class="hero__foot rise" style="--d:.45s">
      <p>One team accountable for how the plan and the portfolio work together.</p>
      <div class="hero__actions">
        <a class="btn btn--paper" href="#contact">Start here</a>
        <a class="textlink textlink--light" href="tel:${SITE.tel}">${SITE.phone}</a>
      </div>
    </div>
  </div>
</section>

<!-- CREDENTIALS -->
<section class="creds" aria-label="How the firm is set up">
  <div class="wrap creds__row">
    <div class="cred" data-reveal><h3>Independent</h3><p>No bank, fund company, insurer or broker-dealer owns any part of this firm.</p></div>
    <div class="cred" data-reveal style="--d:.08s"><h3>Fiduciary</h3><p>Legally and ethically bound to act in your best interest. No commissions, no proprietary products.</p></div>
    <div class="cred" data-reveal style="--d:.16s"><h3>Three decades</h3><p>For over 30 years, our advisors have helped clients grow, preserve and transfer wealth.</p></div>
  </div>
</section>

<!-- TIMING -->
<section class="sec timing" id="timing">
  <div class="wrap">
    <div class="two">
      <p class="eyebrow"><b>I.</b> Timing</p>
      <div>
        <h2 data-reveal>Start the conversation while every option is <em>still open.</em></h2>
        <div class="cols" data-reveal>
          <p>Selling a company or stepping into retirement is a decision that takes shape years before the date arrives. The families who come out ahead began planning while they still had time to shape the tax picture, the structure of a sale and the timing of their income.</p>
          <p>We help clients start that work early, so each big decision feels like the next step in a plan they've been building for years.</p>
        </div>
      </div>
    </div>

    <figure class="horizon" id="horizon" data-reveal>
      <svg viewBox="0 0 1200 380" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Illustration: many options are open years before a sale or retirement, and they narrow to one path as the date arrives">
        <g class="horizon__fan" id="fan"></g>
        <line class="horizon__base" x1="40" y1="330" x2="1160" y2="330"/>
        <g class="horizon__ticks" id="ticks"></g>
        <g class="horizon__labels">
          <text x="64" y="62">The tax picture</text>
          <text x="64" y="196">The structure of a sale</text>
          <text x="64" y="304" >The timing of income</text>
        </g>
        <g id="marker" class="horizon__marker"><line x1="0" y1="24" x2="0" y2="330"/><circle cx="0" cy="330" r="5"/></g>
        <g class="horizon__date"><line x1="960" y1="150" x2="960" y2="330"/><circle cx="960" cy="190" r="6"/><text x="976" y="160">The date</text></g>
      </svg>
      <figcaption>
        <span class="horizon__when" id="when">Ten years out</span>
        <span class="horizon__what" id="what">Every option is still open. There is time to shape the tax picture, the structure of a sale and the timing of income.</span>
      </figcaption>
    </figure>
  </div>
</section>

<!-- APPROACH -->
<section class="sec dark approach" id="approach">
  <div class="wrap">
    <div class="two">
      <p class="eyebrow eyebrow--light"><b>II.</b> Approach</p>
      <h2 data-reveal>Planning and portfolio, <em>held by one team.</em></h2>
    </div>
    <div class="tenets">
      <article class="tenet" data-reveal>
        <span class="tenet__n">01</span>
        <h3>Coordinated advice</h3>
        <p>Your portfolio, taxes, insurance, estate documents and business interests all connect. We manage them within one plan, so a decision made in one area doesn't quietly create a problem in another that goes unnoticed for years.</p>
      </article>
      <article class="tenet" data-reveal style="--d:.06s">
        <span class="tenet__n">02</span>
        <h3>Real independence</h3>
        <p>No bank, fund company, insurer or broker-dealer owns any part of this firm. There are no proprietary products to place and no sales quotas to meet. We're paid the same regardless of which financial product might be needed.</p>
      </article>
      <article class="tenet" data-reveal>
        <span class="tenet__n">03</span>
        <h3>Specialists who know you</h3>
        <p>Tax strategy, estate design, business advisory and risk management are part of the relationship. You work with professionals who already understand your situation, so you never repeat your story with each change.</p>
      </article>
      <article class="tenet" data-reveal style="--d:.06s">
        <span class="tenet__n">04</span>
        <h3>Institutional portfolio construction</h3>
        <p>We use the managers and portfolio structures designed for endowments and large institutions. Direct indexing lets us manage taxes at the level of individual holdings instead of the fund, which matters more as your tax bracket rises.</p>
      </article>
    </div>
  </div>
</section>

<!-- ONE PLAN -->
<section class="sec plan" id="plan">
  <div class="wrap plan__grid">
    <figure class="orbit" id="orbit" data-reveal>
      <svg viewBox="0 0 520 520" role="img" aria-label="Diagram: portfolio, taxes, insurance, estate documents and business interests all connect to one plan">
        <circle class="orbit__ring" cx="260" cy="260" r="196"/>
        <circle class="orbit__ring orbit__ring--in" cx="260" cy="260" r="92"/>
        <g id="chords" class="orbit__chords"></g>
        <g id="nodes" class="orbit__nodes"></g>
        <text class="orbit__core" x="260" y="255">One</text>
        <text class="orbit__core orbit__core--i" x="260" y="287">plan</text>
      </svg>
    </figure>
    <div class="plan__copy">
      <p class="eyebrow"><b>III.</b> One plan</p>
      <h2 data-reveal>Five parts of a financial life. <em>One plan that sees all of them.</em></h2>
      <div class="halves">
        <div class="half" data-reveal>
          <h3>Life-focused planning</h3>
          <p>Tax planning, retirement income design, risk and asset protection, estate structure and business decisions, handled together and not by five separate people who rarely talk. The plan evolves as your children mature, tax laws change and your priorities shift.</p>
          <a class="textlink" href="/private-client">Private Client</a>
        </div>
        <div class="half" data-reveal style="--d:.08s">
          <h3>Investment management</h3>
          <p>We select institutional money managers through ongoing due diligence and build portfolios around each family. Tax management runs all year, not just at year-end. Custody sits with Charles Schwab, Fidelity and Altruist, so your assets remain separate from the advice.</p>
          <a class="textlink" href="/portfolio-management">Portfolio Management</a>
        </div>
      </div>
    </div>
  </div>
</section>

<!-- CLIENTS -->
<section class="sec stone clients" id="clients">
  <div class="wrap">
    <div class="two">
      <p class="eyebrow"><b>IV.</b> Clients</p>
      <h2 data-reveal>For financial lives that have <em>outgrown fragmented advice.</em></h2>
    </div>
    <ul class="roster">
      <li data-reveal><a href="/business-owners"><span class="roster__n">01</span><h3>Business owners</h3><p>You've built something extraordinary. Succession, asset protection and tax planning to protect what you've achieved.</p><i aria-hidden="true">→</i></a></li>
      <li data-reveal><a href="/physicians"><span class="roster__n">02</span><h3>Physicians</h3><p>The white coat changes the math. You start earning a decade later, then income arrives fast.</p><i aria-hidden="true">→</i></a></li>
      <li data-reveal><a href="/attorneys"><span class="roster__n">03</span><h3>Attorneys</h3><p>Your practice demands everything. Your wealth deserves one clear strategy.</p><i aria-hidden="true">→</i></a></li>
      <li data-reveal><a href="/professional-athletes"><span class="roster__n">04</span><h3>Professional athletes</h3><p>Your career has a clock. Your wealth strategy should outlast it.</p><i aria-hidden="true">→</i></a></li>
    </ul>
  </div>
</section>

<!-- FAMILY OFFICE -->
<section class="office" id="office">
  <div class="office__img" id="officeImg" role="img" aria-label="A light-filled private office looking out onto live oaks"></div>
  <div class="wrap office__wrap">
    <div class="office__card" data-reveal>
      <p class="eyebrow"><b>V.</b> Polley Family Office</p>
      <h2>The difference is <em>integration.</em></h2>
      <p>A family office builds tax strategy alongside the CPA and tests it against the estate plan and the investment portfolio before anyone acts. Polley Family Office is a separate company; our Polley Private Client members get virtual family office access to it.</p>
      <a class="btn btn--dark" href="/polley-family-office">Explore the family office</a>
    </div>
  </div>
</section>

<!-- SERVICES -->
<section class="sec services" id="services">
  <div class="wrap">
    <div class="two">
      <p class="eyebrow"><b>VI.</b> Services</p>
      <h2 data-reveal>Everything the plan <em>may call for.</em></h2>
    </div>
    <ol class="index" data-reveal>
      <li><a href="/private-client"><span>01</span><b>Private Client</b><i>→</i></a></li>
      <li><a href="/portfolio-management"><span>02</span><b>Portfolio Management</b><i>→</i></a></li>
      <li><a href="/private-banking"><span>03</span><b>Private Banking</b><i>→</i></a></li>
      <li><a href="/polley-family-office"><span>04</span><b>Polley Family Office</b><i>→</i></a></li>
      <li><a href="/financial-plans"><span>05</span><b>Financial Plans</b><i>→</i></a></li>
      <li><a href="/workplace-accounts"><span>06</span><b>Workplace Accounts</b><i>→</i></a></li>
      <li><a href="/faith-based-investing"><span>07</span><b>Faith-Based Investing</b><i>→</i></a></li>
      <li><a href="/crypto-portfolios"><span>08</span><b>Crypto Portfolios</b><i>→</i></a></li>
      <li><a href="/robo-portfolios"><span>09</span><b>Robo Portfolios</b><i>→</i></a></li>
    </ol>
  </div>
</section>

<!-- ADVISORS -->
<section class="sec stone advisors" id="advisors">
  <div class="wrap">
    <div class="two">
      <p class="eyebrow"><b>VII.</b> Advisors</p>
      <h2 data-reveal>The people <em>accountable to you.</em></h2>
    </div>
    <div class="people">
      <article class="person" data-reveal>
        <div class="person__img"><img src="/img/sean.webp" alt="Sean Polley" width="534" height="467" loading="lazy"></div>
        <div class="person__body">
          <p class="person__role">Founder · Private Wealth Manager</p>
          <h3>Sean Polley</h3>
          <p>A Chartered Wealth Manager and Master Financial Coach. Sean plans for high-net-worth families, successful professionals and business owners, and works closely with their attorneys and CPAs.</p>
          <a class="textlink" href="/sean-polley">Meet Sean</a>
        </div>
      </article>
      <article class="person" data-reveal style="--d:.08s">
        <div class="person__img"><img src="/img/greg.webp" alt="Greg Kite" width="900" height="1349" loading="lazy"></div>
        <div class="person__body">
          <p class="person__role">Senior Wealth Advisor</p>
          <h3>Greg Kite</h3>
          <p>Over 15 years in wealth management, after an NBA career that began with the Boston Celtics, included championships in 1984 and 1986, and finished with the Orlando Magic.</p>
          <a class="textlink" href="/greg-kite">Meet Greg</a>
        </div>
      </article>
    </div>
  </div>
</section>

${contact()}`,
});
function contact() {
  return `<section class="sec dark contact" id="contact">
  <div class="wrap contact__grid">
    <div>
      <p class="eyebrow eyebrow--light"><b>VIII.</b> Begin</p>
      <h2 data-reveal>A relationship with Polley Wealth Management <em>starts with a conversation.</em></h2>
      ${details()}
    </div>
    ${form()}
  </div>
</section>`;
}
