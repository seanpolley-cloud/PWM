import { socialKey, socialSvg } from './social-icons.mjs';
import { SITE, NAV, FOOT } from './site.mjs';
import { cta } from './ui.mjs';

export const V = '12';

const logo = (cls = '') => `<span class="logo ${cls}"><img class="logo__d" src="/img/logo-dark.webp" alt="" width="803" height="225"><img class="logo__l" src="/img/logo-light.webp" alt="" width="803" height="225"></span>`;

function header(page) {
  const top = (g) => `<div class="nav__item${g.key === page.section ? ' is-current' : ''}">
      <button class="nav__top" aria-expanded="false" aria-controls="dd-${g.key}">${g.label}<i aria-hidden="true"></i></button>
      <div class="dd${g.wide ? ' dd--wide' : ''}" id="dd-${g.key}"><div class="dd__in">
        ${g.items.map(([l, h, d]) => `<a href="${h}"${h === '/' + page.slug ? ' aria-current="page"' : ''}><b>${l}</b><span>${d}</span></a>`).join('')}
      </div></div>
    </div>`;
  return `<header class="nav${page.overlay ? ' nav--over' : ''}" id="nav">
  <a class="brand" href="/" aria-label="Polley Wealth Management, home">${logo()}</a>
  <nav class="nav__links" aria-label="Primary">
    ${NAV.map(top).join('')}
    <a class="nav__plain${page.slug === 'client-portals' ? ' is-current' : ''}" href="/client-portals">Client Portals</a>
  </nav>
  <a class="btn btn--line nav__cta" href="/contact">Schedule a conversation</a>
  <button class="nav__burger" aria-label="Menu" aria-expanded="false" aria-controls="menu"><i></i><i></i></button>
</header>
<div class="menu" id="menu" aria-hidden="true" data-lenis-prevent>
  <nav aria-label="Mobile">
    ${NAV.map((g) => `<details${g.key === page.section ? ' open' : ''}><summary>${g.label}<i aria-hidden="true"></i></summary><div>${g.items.map(([l, h]) => `<a href="${h}">${l}</a>`).join('')}</div></details>`).join('')}
    <a class="menu__plain" href="/client-portals">Client Portals</a>
    <a class="menu__plain" href="/contact">Contact</a>
  </nav>
  <div class="menu__foot"><a class="btn btn--paper" href="/contact">Schedule a conversation</a><a href="tel:${SITE.tel}">${SITE.phone}</a></div>
</div>`;
}

function footer() {
  return `<footer class="footer">
  <div class="wrap">
    <div class="footer__top">
      <div class="footer__brand">
        <a class="brand brand--foot" href="/" aria-label="Polley Wealth Management, home">${logo('logo--light')}</a>
        <p>${SITE.blurb}</p>
        <address>${SITE.address.join('<br>')}<br><a href="tel:${SITE.tel}">${SITE.phone}</a></address>
      </div>
      ${FOOT.map(([h, links]) => `<nav aria-label="${h}"><h2>${h}</h2>${links.map(([l, u]) => `<a href="${u}">${l}</a>`).join('')}</nav>`).join('')}
    </div>
    <div class="footer__bottom">
      <p class="footer__legal">${SITE.legal}</p>
      <div class="footer__row">
        <p>© ${new Date().getFullYear()} Polley Wealth Management LLC. All rights reserved.</p>
        <p class="footer__social">${SITE.social.map(([l, u]) => { const k = socialKey(l, u); return k ? `<a href="${u}" target="_blank" rel="noopener" aria-label="${attr(l)}" title="${attr(l)}" class="footer__icon">${socialSvg(k, 18)}</a>` : `<a href="${u}" target="_blank" rel="noopener">${l}</a>`; }).join('')}</p>
      </div>
    </div>
  </div>
</footer>`;
}

/* Announcement bar, switched on and written in the admin panel. */
function banner() {
  const b = SITE.banner || {};
  if (!b.on || !b.text) return '';
  const key = attr(b.text + (b.href || '')).slice(0, 80);
  return `<aside class="banner" data-key="${key}" role="region" aria-label="Announcement"><p>${b.text}</p>${b.href ? `<a class="textlink textlink--light" href="${attr(b.href)}">${b.label || 'Learn more'}</a>` : ''}<button class="banner__x" type="button" aria-label="Dismiss announcement">×</button></aside>`;
}

/* Google Analytics, when a measurement ID (G-XXXX) is set in the admin panel. */
function analytics() {
  const id = String(SITE.analytics || '').trim();
  if (!/^G-[A-Z0-9]{4,}$/i.test(id)) return '';
  return `<script async src="https://www.googletagmanager.com/gtag/js?id=${id}"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${id}');</script>`;
}

const attr = (s) => String(s).replace(/&(?!#?\w+;)/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

export function render(page) {
  const title = page.slug === '' ? page.title : `${page.title} | Polley Wealth Management`;
  const url = `${SITE.origin}/${page.slug}`;
  const image = `${SITE.origin}${page.image || '/img/skyline.webp'}`;
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${attr(title)}</title>
<meta name="description" content="${attr(page.description)}">
${page.noindex ? '<meta name="robots" content="noindex">\n' : ''}<link rel="canonical" href="${url}">
<meta property="og:type" content="${page.type || 'website'}">
<meta property="og:site_name" content="${attr(SITE.name)}">
<meta property="og:title" content="${attr(page.title)}">
<meta property="og:description" content="${attr(page.description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${image}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#171717">
<link rel="alternate" type="application/rss+xml" title="Inside Wealth" href="/feed.xml">
${page.head || ''}
<link rel="icon" href="/img/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="apple-touch-icon" href="/img/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Newsreader:ital,opsz,wght@0,6..72,400..500;1,6..72,400..500&family=Hanken+Grotesk:wght@400;500;600&display=swap" rel="stylesheet">
${page.preload ? `<link rel="preload" as="image" href="${page.preload}">` : ''}
<link rel="stylesheet" href="/styles.css?v=${V}">
<script>document.documentElement.classList.add('js')</script>
${analytics()}
<!--realific--><script defer data-site="pk_7yiscdfIfbk6DU6_" src="https://realific.app/r.js"></script><!--/realific-->
</head>
<body class="page-${(page.slug || 'home').split('/')[0]}">
${header(page)}
<main id="top">
${page.body}
${page.cta === false ? '' : cta(page.cta || {})}
</main>
${footer()}
${banner()}
<script src="/vendor/lenis.min.js"></script>
<script src="/app.js?v=${V}"></script>
</body>
</html>
`;
}
