// Page building blocks. Every helper returns an HTML string.
// Text arguments are trusted HTML written by us, so <em>, <a> and <br> may be used inside them.
import { SITE } from './site.mjs';

const ext = (href) => /^https?:/.test(href);
const attrs = (href) => (ext(href) ? ` href="${href}" target="_blank" rel="noopener"` : ` href="${href}"`);
const roman = (n) => ['', 'I.', 'II.', 'III.', 'IV.', 'V.', 'VI.', 'VII.', 'VIII.', 'IX.', 'X.', 'XI.', 'XII.'][n] || '';
const pad = (n) => String(n).padStart(2, '0');
const paras = (t) => (Array.isArray(t) ? t : [t]).filter(Boolean).map((p) => (/^\s*</.test(p) ? p : `<p>${p}</p>`)).join('');

export const link = (label, href, cls = 'textlink') => `<a class="${cls}${ext(href) ? ' is-ext' : ''}"${attrs(href)}>${label}</a>`;
export const btn = (label, href, tone = 'dark') => `<a class="btn btn--${tone}"${attrs(href)}>${label}</a>`;

/* Page opening. tone: 'paper' (default) or 'dark'. image: optional /img path shown as a wide band below. */
export function hero({ eyebrow, title, lede, image, alt = '', tone = 'paper', actions = '', crumb, cls = '', meta = '' }) {
  return `<section class="phero phero--${tone}${cls ? ' ' + cls : ''}">
  <div class="wrap">
    ${crumb ? `<p class="crumb rise"><a href="${crumb[1]}">${crumb[0]}</a><i></i><span>${eyebrow || ''}</span></p>` : eyebrow ? `<p class="eyebrow rise">${eyebrow}</p>` : ''}
    <div class="phero__grid">
      <h1 class="rise" style="--d:.1s">${title}</h1>
      ${lede || actions || meta ? `<div class="phero__side rise" style="--d:.25s">${lede ? `<p class="phero__lede">${lede}</p>` : ''}${meta}${actions ? `<div class="phero__actions">${actions}</div>` : ''}</div>` : ''}
    </div>
  </div>
  ${image ? `<div class="phero__band rise" style="--d:.35s"><div class="phero__img" role="img" aria-label="${alt}" style="background-image:url(${image})" data-parallax></div></div>` : ''}
</section>`;
}

/* A numbered section with the eyebrow in the left rail and the title on the right. tone: paper | stone | dark */
export function section({ id = '', n, eyebrow, title, intro, tone = 'paper', body = '', narrow = false }) {
  return `<section class="sec${tone !== 'paper' ? ' ' + tone : ''}"${id ? ` id="${id}"` : ''}>
  <div class="wrap">
    ${title || intro ? `<div class="two">
      <p class="eyebrow${tone === 'dark' ? ' eyebrow--light' : ''}">${n ? `<b>${roman(n)}</b> ` : ''}${eyebrow || ''}</p>
      <div>${title ? `<h2 data-reveal>${title}</h2>` : ''}${intro ? `<div class="intro" data-reveal>${paras(intro)}</div>` : ''}</div>
    </div>` : eyebrow ? `<p class="eyebrow sec__eyebrow${tone === 'dark' ? ' eyebrow--light' : ''}">${n ? `<b>${roman(n)}</b> ` : ''}${eyebrow}</p>` : ''}
    ${narrow ? `<div class="offset">${body}</div>` : body}
  </div>
</section>`;
}

/* Long-form text set in a readable column. */
export const prose = (t) => `<div class="prose" data-reveal>${paras(t)}</div>`;
/* Two columns of text. */
export const cols = (a, b) => `<div class="cols" data-reveal><div>${paras(a)}</div><div>${paras(b)}</div></div>`;

/* Rows with a number, a title and text. items: [title, text] or {title, text, href} */
export function ledger(items, { start = 1 } = {}) {
  return `<ol class="ledger">${items.map((it, i) => {
    const [title, text, href] = Array.isArray(it) ? it : [it.title, it.text, it.href];
    const inner = `<span class="ledger__n">${pad(i + start)}</span><h3>${title}</h3><div class="ledger__t">${paras(text)}</div>${href ? '<i aria-hidden="true">→</i>' : ''}`;
    return `<li data-reveal>${href ? `<a${attrs(href)}>${inner}</a>` : `<div>${inner}</div>`}</li>`;
  }).join('')}</ol>`;
}

/* Grid of short items. cols: 2 or 3. items: [title, text] */
export function grid(items, { cols = 3, numbered = true } = {}) {
  return `<div class="grid grid--${cols}">${items.map(([title, text], i) => `<article class="cell" data-reveal style="--d:${(i % cols) * 0.06}s">${numbered ? `<span class="cell__n">${pad(i + 1)}</span>` : ''}<h3>${title}</h3>${text ? `<div class="cell__t">${paras(text)}</div>` : ''}</article>`).join('')}</div>`;
}

/* A simple list with gold markers, set in two columns when long. */
export const bullets = (items, { split = items.length > 5 } = {}) => `<ul class="bullets${split ? ' bullets--two' : ''}" data-reveal>${items.map((i) => `<li>${i}</li>`).join('')}</ul>`;

/* Pull quote. */
export const quote = (text, cite) => `<figure class="quote" data-reveal><blockquote>${text}</blockquote>${cite ? `<figcaption>${cite}</figcaption>` : ''}</figure>`;

/* Image beside text. side: 'left' | 'right' */
export function split({ image, alt = '', eyebrow, title, body, side = 'left', portrait = false }) {
  return `<div class="split split--${side}${portrait ? ' split--portrait' : ''}">
  <div class="split__img" data-reveal><img src="${image}" alt="${alt}" loading="lazy"></div>
  <div class="split__copy" data-reveal style="--d:.08s">${eyebrow ? `<p class="eyebrow">${eyebrow}</p>` : ''}${title ? `<h2>${title}</h2>` : ''}${paras(body)}</div>
</div>`;
}

/* Process steps on a line. items: [kicker, title, text] */
export function steps(items) {
  return `<ol class="steps">${items.map(([k, t, x], i) => `<li data-reveal style="--d:${i * 0.07}s"><span class="steps__dot"></span><span class="steps__n">${pad(i + 1)}</span><p class="steps__k">${k}</p><h3>${t}</h3>${x ? `<p class="steps__x">${x}</p>` : ''}</li>`).join('')}</ol>`;
}

/* Accordion. items: [question, answer] */
export function faq(items) {
  return `<div class="faq">${items.map(([q, a]) => `<details data-reveal><summary><span>${q}</span><i aria-hidden="true"></i></summary><div class="faq__a">${paras(a)}</div></details>`).join('')}</div>`;
}

/* Tiles that open another site or page. items: [title, text, href, cta] */
export function tiles(items, { cols = 3 } = {}) {
  return `<div class="tiles tiles--${cols}">${items.map(([title, text, href, cta = 'Open'], i) => `<a class="tile" data-reveal style="--d:${(i % cols) * 0.06}s"${attrs(href)}><h3>${title}</h3>${text ? `<p>${text}</p>` : ''}<span class="tile__go">${cta}<i aria-hidden="true">${ext(href) ? '↗' : '→'}</i></span></a>`).join('')}</div>`;
}

/* Index of links to other pages. items: [label, href] */
export function index(items) {
  return `<ol class="index" data-reveal>${items.map(([label, href], i) => `<li><a${attrs(href)}><span>${pad(i + 1)}</span><b>${label}</b><i>→</i></a></li>`).join('')}</ol>`;
}

/* Key facts in a row. items: [label, value] */
export const facts = (items) => `<dl class="facts" data-reveal>${items.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`;

/* Callout card on a tinted panel. */
export const note = (title, text, action = '') => `<aside class="note" data-reveal>${title ? `<h3>${title}</h3>` : ''}${paras(text)}${action ? `<div class="note__a">${action}</div>` : ''}</aside>`;

/* Enquiry form. app.js sends it to /api/forms, which stores it in the admin panel's inbox. */
export function form({ full = false, label = 'Schedule a conversation', subject = 'Website enquiry' } = {}) {
  return `<form class="form" data-reveal data-subject="${subject}" novalidate>
  ${full ? `<div class="form__row">` : ''}<label><span>Name</span><input type="text" name="name" autocomplete="name" required></label>
  <label><span>Phone</span><input type="tel" name="phone" autocomplete="tel" required></label>${full ? '</div>' : ''}
  <label><span>Email</span><input type="email" name="email" autocomplete="email" required></label>
  ${full ? `<label><span>What would you like to discuss?</span><select name="topic"><option>Private wealth management</option><option>Retirement and income planning</option><option>Business succession or sale</option><option>Tax and estate planning</option><option>Polley Family Office</option><option>Something else</option></select></label>
  <label><span>Anything we should know (optional)</span><textarea name="message" rows="3"></textarea></label>` : ''}
  <label class="form__hp" aria-hidden="true">Website<input type="text" name="website" tabindex="-1" autocomplete="off"></label>
  <button class="btn btn--${full ? 'dark' : 'paper'}" type="submit">${label}</button>
  <p class="form__note" role="status" aria-live="polite"></p>
</form>`;
}

/* A form with its own fields. Like the enquiry form, messages go to the admin panel's inbox.
   fields: [label, name, type, required] ; rows of two are made by passing a nested array. */
export function fieldsForm({ fields, label = 'Send', subject = 'Website enquiry', note = '' }) {
  const field = ([l, name, type = 'text', req = false]) => type === 'textarea'
    ? `<label><span>${l}${req ? '' : ' (optional)'}</span><textarea name="${name}" rows="3"${req ? ' required' : ''}></textarea></label>`
    : `<label><span>${l}${req ? '' : ' (optional)'}</span><input type="${type}" name="${name}"${type === 'email' ? ' autocomplete="off"' : ''}${req ? ' required' : ''}></label>`;
  return `<form class="form" data-reveal data-subject="${subject}" novalidate>
  ${fields.map((f) => (Array.isArray(f[0]) ? `<div class="form__row">${f.map(field).join('')}</div>` : field(f))).join('\n  ')}
  ${note ? `<p class="form__fine">${note}</p>` : ''}
  <label class="form__hp" aria-hidden="true">Website<input type="text" name="website" tabindex="-1" autocomplete="off"></label>
  <button class="btn btn--dark" type="submit">${label}</button>
  <p class="form__note" role="status" aria-live="polite"></p>
</form>`;
}

/* Office, phone and hours. */
export const details = () => `<dl class="details" data-reveal>
  <div><dt>Office</dt><dd>${SITE.address.join('<br>')}</dd></div>
  <div><dt>Phone</dt><dd><a href="tel:${SITE.tel}">${SITE.phone}</a></dd></div>
  <div><dt>Hours</dt><dd>${SITE.hours.filter(([, v]) => !/closed/i.test(v)).map(([d, v]) => `${d}, ${v}`).join('<br>')}</dd></div>
</dl>`;

/* Closing invitation used at the foot of most pages. */
export function cta({ title = 'A relationship with Polley Wealth Management <em>starts with a conversation.</em>', text = 'Talk with an advisor by phone or video, whichever suits you.', primary = ['Schedule a conversation', '/contact'], secondary = [SITE.phone, `tel:${SITE.tel}`] } = {}) {
  return `<section class="sec dark cta">
  <div class="wrap cta__grid">
    <h2 data-reveal>${title}</h2>
    <div class="cta__side" data-reveal style="--d:.1s"><p>${text}</p><div class="cta__actions">${btn(primary[0], primary[1], 'paper')}${secondary ? `<a class="textlink textlink--light"${attrs(secondary[1])}>${secondary[0]}</a>` : ''}</div></div>
  </div>
</section>`;
}
