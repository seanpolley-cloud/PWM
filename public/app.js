(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NS = 'http://www.w3.org/2000/svg';
  const el = (name, attrs, parent) => { const n = document.createElementNS(NS, name); for (const k in attrs) n.setAttribute(k, attrs[k]); parent && parent.appendChild(n); return n; };

  /* smooth scroll + in-page anchors */
  let lenis = null;
  if (window.Lenis && !reduced) lenis = new window.Lenis({ lerp: 0.09 });
  $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
    const t = a.getAttribute('href').length > 1 && $(a.getAttribute('href'));
    if (!t) return;
    e.preventDefault(); closeMenu();
    if (lenis) lenis.scrollTo(t, { duration: 1.4, offset: -80 }); else t.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  }));

  /* mobile menu */
  const nav = $('#nav'), burger = $('.nav__burger'), menu = $('#menu');
  function closeMenu() {
    if (!menu.classList.contains('open')) return;
    menu.classList.remove('open'); menu.setAttribute('aria-hidden', 'true'); document.body.classList.remove('menu-open');
    burger.setAttribute('aria-expanded', 'false'); lenis && lenis.start();
  }
  burger.addEventListener('click', () => {
    if (menu.classList.contains('open')) return closeMenu();
    menu.classList.add('open'); menu.setAttribute('aria-hidden', 'false'); document.body.classList.add('menu-open');
    burger.setAttribute('aria-expanded', 'true'); lenis && lenis.stop();
  });

  /* desktop dropdowns: hover on pointer devices, click and keyboard everywhere */
  const items = $$('.nav__item');
  let timer = 0;
  const setOpen = (item, on) => { item.classList.toggle('open', on); $('.nav__top', item).setAttribute('aria-expanded', String(on)); };
  const closeAll = (except) => items.forEach((i) => i !== except && setOpen(i, false));
  const hover = matchMedia('(hover: hover)').matches;
  let hoverAt = 0;
  items.forEach((item) => {
    const top = $('.nav__top', item);
    top.addEventListener('click', () => {
      if (performance.now() - hoverAt < 600 && item.classList.contains('open')) return; // the hover already opened it
      const on = !item.classList.contains('open'); closeAll(item); setOpen(item, on);
    });
    if (hover) {
      item.addEventListener('pointerenter', (e) => {
        if (e.pointerType !== 'mouse') return;
        clearTimeout(timer); if (!item.classList.contains('open')) hoverAt = performance.now(); closeAll(item); setOpen(item, true);
      });
      item.addEventListener('pointerleave', () => { timer = setTimeout(() => setOpen(item, false), 180); });
    }
    item.addEventListener('focusout', (e) => { if (!item.contains(e.relatedTarget)) setOpen(item, false); });
  });
  document.addEventListener('click', (e) => { if (!e.target.closest('.nav__item')) closeAll(); });
  addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const open = items.find((i) => i.classList.contains('open'));
    if (open) { setOpen(open, false); $('.nav__top', open).focus(); }
    closeMenu();
  });

  /* reveals */
  const io = new IntersectionObserver((es) => es.forEach((en) => {
    if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
  }), { threshold: 0.1, rootMargin: '0px 0px -5% 0px' });
  $$('[data-reveal]').forEach((n) => io.observe(n));

  /* horizon (home): many options open early, narrowing to one path at the date.
     Phones get their own, narrower drawing so the labels stay a readable size. */
  const narrowMQ = matchMedia('(max-width:720px)');
  const horizon = $('#horizon'), fan = $('#fan'), marker = $('#marker'), when = $('#when'), what = $('#what');
  const LAYOUTS = {
    wide: { w: 1200, h: 380, x0: 40, xd: 960, xe: 1160, yd: 190, base: 330, tickY: 364, lx: 64, c: [430, 690], tx: 16, first: ' years before' },
    narrow: { w: 640, h: 400, x0: 10, xd: 470, xe: 630, yd: 190, base: 340, tickY: 380, lx: 24, c: [230, 360], tx: 12, first: ' yrs' },
  };
  let L = LAYOUTS.wide, clipRect = null, lastP = 0;
  const set = (n, a) => { for (const k in a) n.setAttribute(k, a[k]); };
  function drawHorizon() {
    L = narrowMQ.matches ? LAYOUTS.narrow : LAYOUTS.wide;
    const svg = fan.ownerSVGElement;
    svg.setAttribute('viewBox', `0 0 ${L.w} ${L.h}`);
    if (!clipRect) clipRect = el('rect', { x: 0, y: 0 }, el('clipPath', { id: 'travelled' }, el('defs', {}, svg)));
    set(clipRect, { width: L.x0, height: L.h });
    fan.replaceChildren();
    const base = el('g', {}, fan), lit = el('g', { class: 'lit', 'clip-path': 'url(#travelled)' }, fan);
    const KEYS = [1, 7, 12], labels = $$('.horizon__labels text');
    for (let i = 0; i < 13; i++) {
      const y = 40 + i * (260 / 12);
      const d = `M${L.x0},${y.toFixed(1)} C ${L.c[0]},${y.toFixed(1)} ${L.c[1]},${L.yd} ${L.xd},${L.yd}`;
      const key = KEYS.includes(i);
      [base, lit].forEach((g) => el('path', key ? { d, class: 'key' } : { d }, g));
      if (key) set(labels[KEYS.indexOf(i)], { x: L.lx, y: (y - 10).toFixed(1) });
    }
    [base, lit].forEach((g) => el('path', { d: `M${L.xd},${L.yd} L${L.xe},${L.yd}`, class: 'key' }, g));
    set($('.horizon__base'), { x1: L.x0, y1: L.base, x2: L.xe, y2: L.base });
    const ticks = $('#ticks');
    ticks.replaceChildren();
    for (let i = 0; i <= 10; i++) {
      const x = L.x0 + i * ((L.xd - L.x0) / 10);
      el('line', { x1: x, y1: L.base, x2: x, y2: L.base + (i % 2 ? 6 : 11) }, ticks);
      if (i % 2 === 0 && i < 10) {
        const t = el('text', { x, y: L.tickY }, ticks);
        t.textContent = (10 - i) + (i === 0 ? L.first : '');
        if (i === 0) t.style.textAnchor = 'start';
      }
    }
    set($('.horizon__date line'), { x1: L.xd, x2: L.xd, y2: L.base });
    set($('.horizon__date circle'), { cx: L.xd, cy: L.yd });
    set($('.horizon__date text'), { x: L.xd + L.tx });
    set($('line', marker), { y2: L.base });
    set($('circle', marker), { cy: L.base });
    setHorizon(lastP);
  }
  const STAGES = [
    ['Ten years out', 'Every option is still open. There is time to shape the tax picture, the structure of a sale and the timing of income.'],
    ['A few years out', 'The choices begin to narrow. The plan is already doing its work.'],
    ['The date', 'The decision feels like the next step in a plan you have been building for years.'],
  ];
  let stage = 0;
  function setHorizon(p) {
    lastP = p;
    const x = L.x0 + p * (L.xd - L.x0);
    marker.setAttribute('transform', `translate(${x.toFixed(1)},0)`);
    clipRect.setAttribute('width', x.toFixed(1));
    const s = x >= L.xd - 4 ? 2 : p > 0.4 ? 1 : 0;
    if (s !== stage) { stage = s; when.textContent = STAGES[s][0]; what.textContent = STAGES[s][1]; }
  }
  if (fan) {
    lastP = reduced ? 1 : 0;
    drawHorizon();
    narrowMQ.addEventListener('change', drawHorizon);
  }

  /* orbit (home): five parts, every one connected to the others */
  const orbit = $('#orbit');
  if (orbit) {
    const NAMES = ['Portfolio', 'Taxes', 'Insurance', 'Estate documents', 'Business interests'];
    const chords = $('#chords'), nodes = $('#nodes'), pts = [], lines = [], groups = [], texts = [];
    orbit.querySelector('svg').setAttribute('viewBox', '-120 0 760 520');
    NAMES.forEach((_, i) => { const a = (-90 + i * 72) * Math.PI / 180; pts.push([260 + Math.cos(a) * 196, 260 + Math.sin(a) * 196]); });
    for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) lines.push([i, j, el('line', { x1: pts[i][0], y1: pts[i][1], x2: pts[j][0], y2: pts[j][1] }, chords)]);
    let hovering = false, cur = -1, seen = false;
    NAMES.forEach((name, i) => {
      const [x, y] = pts[i], g = el('g', { tabindex: 0, role: 'button', 'aria-label': name }, nodes);
      el('circle', { cx: x, cy: y, r: 7 }, g);
      const anchor = i === 0 ? 'middle' : i < 3 ? 'start' : 'end';
      const tx = i === 0 ? x : x + (i < 3 ? 18 : -18), ty = i === 0 ? y - 20 : y + (i === 2 || i === 3 ? 30 : 7);
      texts.push(el('text', { x: tx, y: ty, 'text-anchor': anchor }, g));
      groups.push(g);
      const on = () => { hovering = true; light(i); }, off = () => { hovering = false; };
      g.addEventListener('pointerenter', on); g.addEventListener('pointerleave', off);
      g.addEventListener('focus', on); g.addEventListener('blur', off);
    });
    /* on phones the two long names break onto two lines so they fit at a larger size */
    function labelOrbit() {
      texts.forEach((t, i) => {
        const words = NAMES[i].split(' ');
        t.replaceChildren();
        if (narrowMQ.matches && words.length > 1) {
          words.forEach((w, k) => { const s = el('tspan', { x: t.getAttribute('x') }, t); if (k) s.setAttribute('dy', '1.1em'); s.textContent = w; });
        } else t.textContent = NAMES[i];
      });
    }
    labelOrbit();
    narrowMQ.addEventListener('change', labelOrbit);
    function light(i) {
      cur = i; orbit.classList.add('has-on');
      groups.forEach((g, k) => g.classList.toggle('on', k === i));
      lines.forEach(([a, b, l]) => l.classList.toggle('on', a === i || b === i));
    }
    new IntersectionObserver(([en]) => { seen = en.isIntersecting; }, { threshold: 0.3 }).observe(orbit);
    if (reduced) light(0);
    else setInterval(() => { if (seen && !hovering && !document.hidden) light((cur + 1) % 5); }, 2600);
  }

  /* forms: messages go to the firm's inbox */
  const loadedAt = performance.now();
  const phone = (($('a[href^="tel:"]') || {}).textContent || '').trim();
  $$('form.form').forEach((form) => form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const note = $('.form__note', form), button = $('button[type=submit]', form);
    const missing = $$('[required]', form).filter((i) => !i.value.trim() || !i.checkValidity());
    if (missing.length) { note.textContent = 'Please complete the required fields, with a valid email address.'; missing[0].focus(); return; }
    const fields = {};
    $$('label input, label select, label textarea', form).forEach((i) => {
      if (i.name !== 'website' && i.value.trim()) fields[$('span', i.closest('label')).textContent.replace(/ \(optional\)$/, '')] = i.value.trim();
    });
    button.disabled = true; note.textContent = 'Sending…';
    try {
      const res = await fetch('/api/forms', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ form: form.dataset.subject || 'Website enquiry', page: location.pathname, fields, hp: (form.elements.website || {}).value || '', t: Math.round(performance.now() - loadedAt) }),
      });
      const out = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(out.error || 'failed');
      form.reset();
      note.textContent = 'Thank you. Your message has reached our office, and we will be in touch shortly.';
    } catch (err) {
      note.textContent = (err.message && err.message !== 'failed' && !/fetch|network/i.test(err.message) ? err.message + ' ' : 'Your message could not be sent. ') + (phone ? `Please call ${phone}.` : 'Please call the office.');
    } finally { button.disabled = false; }
  }));

  /* announcement bar: dismissed until its text changes */
  const banner = $('.banner');
  if (banner) {
    const key = 'pwm-banner:' + banner.dataset.key;
    if (sessionStorage.getItem(key)) banner.remove();
    else $('.banner__x', banner).addEventListener('click', () => { sessionStorage.setItem(key, '1'); banner.remove(); });
  }

  /* blog: filter the article list by topic */
  const chips = $$('.chips button');
  if (chips.length) {
    const rows = $$('.posts > li'), count = $('#postCount');
    chips.forEach((c) => c.addEventListener('click', () => {
      const topic = c.dataset.topic;
      chips.forEach((x) => x.setAttribute('aria-pressed', String(x === c)));
      let shown = 0;
      rows.forEach((r) => { const on = !topic || r.dataset.topics.split('|').includes(topic); r.hidden = !on; shown += on; });
      if (count) count.textContent = `${shown} article${shown === 1 ? '' : 's'}`;
    }));
  }

  /* frame loop: nav state, parallax, horizon marker */
  const hero = $('.hero'), heroImg = $('#heroImg');
  const para = $$('[data-parallax], .office__img');
  const over = nav.classList.contains('nav--over');
  let lastY = scrollY;
  function frame(t) {
    lenis && lenis.raf(t);
    const y = scrollY, vh = innerHeight, dy = y - lastY;
    if (over) nav.classList.toggle('solid', y > (hero ? hero.offsetHeight - 90 : 10));
    if (Math.abs(dy) > 2 && !menu.classList.contains('open') && !items.some((i) => i.classList.contains('open'))) nav.classList.toggle('hide', dy > 0 && y > vh * 0.9);
    lastY = y;
    if (!reduced) {
      if (heroImg && y < vh * 1.2) heroImg.style.translate = `0 ${(y * 0.16).toFixed(1)}px`;
      for (const p of para) {
        const r = p.parentElement.getBoundingClientRect();
        if (r.bottom > 0 && r.top < vh) p.style.translate = `0 ${(((r.top + r.height / 2) - vh / 2) * -0.08).toFixed(1)}px`;
      }
      if (horizon) {
        const h = horizon.getBoundingClientRect();
        if (h.bottom > -200 && h.top < vh + 200) setHorizon(clamp((vh * 0.82 - h.top) / (vh * 0.62)));
      }
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
