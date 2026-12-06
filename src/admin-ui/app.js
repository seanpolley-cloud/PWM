/* Polley Wealth admin panel. One file, no build step. */
(() => {
  'use strict';

  /* ---------------- helpers ---------------- */
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const e = (v) => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const app = $('#app');
  const SITE_ORIGIN = location.origin.replace('//admin.', '//');
  const plain = (html) => { const d = document.createElement('div'); d.innerHTML = html; return (d.textContent || '').replace(/\s+/g, ' ').trim(); };
  const parseTime = (s) => (s ? new Date(/Z|[+-]\d\d:?\d\d$/.test(s) ? s : s.replace(' ', 'T') + 'Z') : null);
  const ago = (s) => {
    const d = parseTime(s); if (!d || isNaN(d)) return '';
    const sec = (Date.now() - d) / 1000;
    if (sec < 60) return 'just now';
    if (sec < 3600) return Math.floor(sec / 60) + ' min ago';
    if (sec < 86400) return Math.floor(sec / 3600) + ' h ago';
    if (sec < 86400 * 7) return Math.floor(sec / 86400) + ' d ago';
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: d.getFullYear() === new Date().getFullYear() ? undefined : 'numeric' });
  };
  const fullTime = (s) => { const d = parseTime(s); return d ? d.toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' }) : ''; };
  const day = (s) => new Date(s + 'T12:00:00Z').toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' });
  const size = (n) => (n > 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB');
  const slugify = (s) => String(s).toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 90);

  function toast(msg, err) {
    const t = document.createElement('div');
    t.className = 'toast' + (err ? ' toast--err' : '');
    t.textContent = msg;
    $('#toasts').append(t);
    setTimeout(() => t.remove(), err ? 6000 : 3200);
  }

  async function api(path, { method = 'GET', body, form } = {}) {
    const opts = { method, headers: {}, credentials: 'same-origin' };
    if (method !== 'GET') opts.headers['x-pwm'] = '1';
    if (form) opts.body = form;
    else if (body !== undefined) { opts.headers['content-type'] = 'application/json'; opts.body = JSON.stringify(body); }
    let res;
    try { res = await fetch('/api/admin/' + path, opts); } catch { throw new Error('No connection. Check the internet and try again.'); }
    const data = await res.json().catch(() => ({}));
    if (res.status === 401) { showLogin(data.error); throw Object.assign(new Error(data.error || 'Signed out'), { quiet: true }); }
    if (!res.ok) throw new Error(data.error || 'Something went wrong.');
    return data;
  }
  const fail = (err) => { if (!err.quiet) { console.error(err); toast(err.message, true); } };

  async function busy(btn, fn) {
    if (btn) { btn.disabled = true; btn.dataset.label = btn.innerHTML; btn.innerHTML = '<span class="spinner" style="width:14px;height:14px"></span>'; }
    try { return await fn(); } catch (err) { fail(err); return undefined; } finally { if (btn && btn.isConnected) { btn.disabled = false; btn.innerHTML = btn.dataset.label; } }
  }

  function confirmBox(title, text, { ok = 'Confirm', danger = false } = {}) {
    return new Promise((resolve) => {
      const d = dialog(`<div class="dlg__h"><h2>${e(title)}</h2></div><div class="dlg__b"><p>${text}</p></div>
        <div class="dlg__f"><button class="btn" value="no">Cancel</button><button class="btn ${danger ? 'btn--danger' : 'btn--primary'}" value="yes">${e(ok)}</button></div>`);
      d.addEventListener('click', (ev) => { const b = ev.target.closest('button[value]'); if (b) { d.close(); resolve(b.value === 'yes'); } });
      d.addEventListener('cancel', () => resolve(false));
    });
  }
  function dialog(html, cls = '') {
    const d = document.createElement('dialog');
    d.className = cls;
    d.innerHTML = html;
    document.body.append(d);
    d.addEventListener('close', () => setTimeout(() => d.remove(), 50));
    d.showModal();
    return d;
  }
  function counter(input, max) {
    const label = input.closest('.field').querySelector('.count-hint');
    const upd = () => { const n = input.value.length; label.textContent = `${n} / ${max}`; label.classList.toggle('over', n > max); };
    input.addEventListener('input', upd); upd();
  }
  const serp = (title, url, desc) => `<div class="serp"><cite>${e(url)}</cite><b>${e(title || 'Page title')}</b><p>${e(desc || 'Add a description to control what search engines show under the title.')}</p></div>`;

  /* ---------------- icons ---------------- */
  const I = (p) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const ICON = {
    home: I('<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>'),
    pages: I('<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>'),
    blog: I('<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>'),
    inbox: I('<path d="M3 13h5l1.5 3h5L16 13h5"/><path d="M5.5 5h13L21 13v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-6z"/>'),
    media: I('<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/>'),
    settings: I('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
    redirect: I('<path d="M4 7h11a4 4 0 0 1 0 8H8"/><path d="m11 18-3-3 3-3"/>'),
    activity: I('<path d="M3 12h4l3-8 4 16 3-8h4"/>'),
    out: I('<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>'),
    ext: I('<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>'),
    plus: I('<path d="M12 5v14M5 12h14"/>'),
    search: I('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
    trash: I('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>'),
    star: I('<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>'),
    starOn: '<svg viewBox="0 0 24 24" fill="#b39a63" stroke="#b39a63" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/></svg>',
    eye: I('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
    desktop: I('<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M8 20h8M12 16v4"/>'),
    tablet: I('<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M11 18h2"/>'),
    phone: I('<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/>'),
    reload: I('<path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/>'),
    menu: I('<path d="M4 6h16M4 12h16M4 18h16"/>'),
    bold: I('<path d="M7 5h6a3.5 3.5 0 0 1 0 7H7zM7 12h7a3.5 3.5 0 0 1 0 7H7z"/>'),
    italic: I('<path d="M14 5h-4M14 19h-4M14 5l-4 14"/>'),
    link: I('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>'),
    ul: I('<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r=".8"/><circle cx="4.5" cy="12" r=".8"/><circle cx="4.5" cy="18" r=".8"/>'),
    ol: I('<path d="M10 6h10M10 12h10M10 18h10M4 5l1.5-1v5M4 14.5a1.5 1.5 0 0 1 3 0c0 1.5-3 2-3 4h3"/>'),
    quote: I('<path d="M7 7h4v4c0 3-2 5-4 6M15 7h4v4c0 3-2 5-4 6"/>'),
    image: I('<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/>'),
    hr: I('<path d="M4 12h16"/>'),
    clear: I('<path d="M5 5h11M10 5 7 19M4 4l16 16"/>'),
    undo: I('<path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>'),
    redo: I('<path d="m15 14 5-5-5-5"/><path d="M20 9H10a6 6 0 0 0 0 12h3"/>'),
    code: I('<path d="m8 8-4 4 4 4M16 8l4 4-4 4M14 4l-4 16"/>'),
    copy: I('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>'),
    mail: I('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>'),
    download: I('<path d="M12 4v12M7 11l5 5 5-5M5 20h14"/>'),
    back: I('<path d="M15 18l-6-6 6-6"/>'),
    lock: I('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>'),
  };

  /* ---------------- sign in ---------------- */
  let signedIn = false;
  function showLogin(message) {
    signedIn = false;
    dirty = null;
    app.innerHTML = `<div class="login">
      <div class="login__art"><img src="/img/logo-light.webp" alt="Polley Wealth Management"><blockquote>Everything on polleywealth.com, in one place.</blockquote><small>Website administration</small></div>
      <div class="login__form"><form novalidate>
        <h1>Welcome back</h1><p>Enter the admin passcode to continue.</p>
        <label class="field"><span>Passcode</span><input type="password" name="passcode" autocomplete="current-password" required autofocus></label>
        <button class="btn btn--primary btn--block" type="submit">${ICON.lock} Sign in</button>
        <p class="err" role="alert">${e(message && message !== 'Signed out' ? message : '')}</p>
      </form></div></div>`;
    const f = $('form', app);
    f.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      const btn = $('button', f), err = $('.err', f), passcode = f.passcode.value;
      if (!passcode) { err.textContent = 'Enter the passcode.'; return; }
      err.textContent = '';
      await busy(btn, async () => {
        const res = await fetch('/api/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ passcode }) });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) { err.textContent = data.error || 'Could not sign in.'; f.passcode.select(); return; }
        signedIn = true;
        shell();
        route();
      });
    });
  }

  async function signOut() {
    await fetch('/api/logout', { method: 'POST', headers: { 'x-pwm': '1' } });
    location.hash = '#/';
    showLogin();
  }

  /* ---------------- layout ---------------- */
  const NAV = [
    ['', 'Dashboard', 'home'], ['pages', 'Pages', 'pages'], ['blog', 'Inside Wealth', 'blog'], ['inbox', 'Inbox', 'inbox'],
    ['media', 'Media', 'media'], null, ['settings', 'Site settings', 'settings'], ['redirects', 'Redirects', 'redirect'], ['activity', 'Activity', 'activity'],
  ];
  function shell() {
    app.innerHTML = `<div class="shell">
      <aside class="side">
        <div class="side__brand"><img src="/img/logo-light.webp" alt="Polley Wealth Management"><span>Admin</span></div>
        <nav class="nav">${NAV.map((n) => n ? `<a href="#/${n[0]}" data-nav="${n[0]}">${ICON[n[2]]}<span>${n[1]}</span>${n[0] === 'inbox' ? '<i class="count" id="unread" hidden></i>' : ''}</a>` : '<div class="nav__label">Site</div>').join('')}</nav>
        <div class="side__foot">
          <a class="btn btn--ghost" href="${SITE_ORIGIN}" target="_blank" rel="noopener">${ICON.ext} View website</a>
          <button class="btn btn--ghost" id="signout">${ICON.out} Sign out</button>
        </div>
      </aside>
      <div class="main"><header class="top"><button class="btn btn--icon btn--ghost burger" aria-label="Menu">${ICON.menu}</button><h1 id="title"></h1><div class="row" id="actions"></div></header><main class="view" id="view"></main></div>
    </div>`;
    $('#signout').onclick = signOut;
    $('.burger').onclick = () => $('.shell').classList.toggle('menu');
    $('.nav').addEventListener('click', () => $('.shell').classList.remove('menu'));
    refreshUnread();
  }
  function header(title, actions = '', back) {
    $('#title').innerHTML = (back ? `<a class="crumb" href="${back[0]}">${e(back[1])}</a> <span class="muted">/</span> ` : '') + e(title);
    $('#actions').innerHTML = actions;
    document.title = `${plain(title)} · Polley Wealth Admin`;
  }
  async function refreshUnread() {
    try {
      const s = await api('summary');
      const n = s.messages.unread || 0, el = $('#unread');
      if (el) { el.textContent = n; el.hidden = !n; }
      return s;
    } catch { return null; }
  }

  /* ---------------- router ---------------- */
  let dirty = null; // a message when there are unsaved changes
  let cleanup = null;
  let lastHash = location.hash;
  window.addEventListener('beforeunload', (ev) => { if (dirty) { ev.preventDefault(); ev.returnValue = dirty; } });
  window.addEventListener('hashchange', () => {
    if (dirty && !confirm(dirty + '\n\nLeave without saving?')) { history.replaceState(null, '', lastHash); return; }
    dirty = null;
    route();
  });

  async function route() {
    if (!signedIn) return;
    lastHash = location.hash;
    if (cleanup) { cleanup(); cleanup = null; }
    const [path, query] = (location.hash.slice(2) || '').split('?');
    const parts = path.split('/').map(decodeURIComponent);
    const params = new URLSearchParams(query || '');
    $$('.nav a').forEach((a) => a.classList.toggle('on', a.dataset.nav === parts[0]));
    const view = $('#view');
    view.className = 'view';
    view.innerHTML = '<div class="boot" style="height:40vh"><span class="spinner"></span></div>';
    window.scrollTo(0, 0);
    try {
      const v = VIEWS[parts[0]] || VIEWS[''];
      await v(view, parts.slice(1), params);
    } catch (err) { fail(err); }
  }

  /* ---------------- dashboard ---------------- */
  async function dashboard(view) {
    const s = await refreshUnread();
    if (!s) return;
    const hour = new Date().getHours();
    header(hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening', `<a class="btn btn--primary" href="#/blog/new">${ICON.plus} New article</a>`);
    const b = s.banner;
    view.innerHTML = `
      <div class="stats">
        <a class="card stat" href="#/blog"><small>Inside Wealth</small><b>${s.posts.published || 0}</b><span>published articles${s.posts.drafts ? ` · ${s.posts.drafts} draft${s.posts.drafts > 1 ? 's' : ''}` : ''}</span></a>
        <a class="card stat" href="#/inbox"><small>Inbox</small><b>${s.messages.unread || 0}</b><span>unread of ${s.messages.total || 0} messages</span></a>
        <a class="card stat" href="#/pages"><small>Pages</small><b>${s.edits}</b><span>text changes on the site</span></a>
        <a class="card stat" href="#/media"><small>Media</small><b>${s.media}</b><span>uploaded files</span></a>
        <a class="card stat" href="#/redirects"><small>Redirects</small><b>${s.redirects.hits || 0}</b><span>visitors redirected from ${s.redirects.n} old addresses</span></a>
      </div>
      <div class="cols">
        <div>
          <section class="card"><div class="card__h"><h2>Latest messages</h2><a class="btn btn--sm" href="#/inbox">Open inbox</a></div>
            ${s.recent.length ? `<ul class="feed">${s.recent.map((m) => `<li><a href="#/inbox/${m.id}" style="text-decoration:none;display:flex;gap:12px;flex:1">${m.read ? '' : '<span class="pill pill--gold">New</span>'}<span><b>${e(m.name || m.email || 'A visitor')}</b> <span class="muted">· ${e(m.form)}</span></span><time>${ago(m.created_at)}</time></a></li>`).join('')}</ul>`
              : '<div class="empty"><b>No messages yet</b>Messages sent from the website’s forms arrive here.</div>'}
          </section>
          <section class="card"><div class="card__h"><h2>Quick actions</h2></div><div class="card__b row">
            <a class="btn" href="#/pages/edit?p=/">${ICON.pages} Edit the homepage</a>
            <a class="btn" href="#/blog/new">${ICON.blog} Write an article</a>
            <a class="btn" href="#/settings/banner">${ICON.settings} Announcement bar</a>
            <a class="btn" href="#/settings/contact">${ICON.settings} Phone, email & hours</a>
            <a class="btn" href="#/media">${ICON.media} Upload a file</a>
          </div></section>
        </div>
        <div>
          <section class="card"><div class="card__h"><h2>Announcement bar</h2><span class="pill ${b.on ? 'pill--green' : ''}">${b.on ? 'Showing' : 'Off'}</span></div>
            <div class="card__b">${b.text ? `<div class="banner-prev"><span>${b.text}</span>${b.label ? `<a>${e(b.label)} →</a>` : ''}</div>` : '<p class="muted">Show a short notice at the bottom of every page, such as office closures or an upcoming seminar.</p>'}
            <p style="margin-top:12px"><a class="btn btn--sm" href="#/settings/banner">Change</a></p></div></section>
          <section class="card"><div class="card__h"><h2>Recent activity</h2><a class="btn btn--sm btn--ghost" href="#/activity">All</a></div>
            <ul class="feed">${s.activity.map((a) => `<li><span class="tag">${e(a.action)}</span><span>${e(a.detail)}</span><time>${ago(a.at)}</time></li>`).join('') || '<li class="muted">Nothing yet.</li>'}</ul></section>
          ${s.webhook ? '' : `<section class="card"><div class="card__b"><p class="muted">Want an alert when a message arrives? Add a notification webhook (Zapier, Make or Slack) in <a href="#/settings/integrations">Site settings</a>.</p></div></section>`}
        </div>
      </div>`;
  }

  /* ---------------- pages ---------------- */
  const SECTION_NAMES = { home: 'Home', firm: 'Firm', services: 'Services', clients: 'Who we serve', insights: 'Insights', contact: 'Contact', other: 'Other pages' };
  async function pages(view, parts, params) {
    if (parts[0] === 'edit') return pageEditor(view, params.get('p') || '/');
    header('Pages');
    const { pages: list, globalEdits } = await api('pages');
    const groups = {};
    for (const p of list) (groups[p.section] = groups[p.section] || []).push(p);
    view.innerHTML = `
      <div class="toolbar"><label class="search">${ICON.search}<input class="input" type="search" placeholder="Find a page" aria-label="Find a page"></label>
        <span class="muted">Click <b>Edit</b> to change any text on a page, right on the page.</span></div>
      <section class="card"><div class="card__h"><h2>Header, menu, footer and announcement bar</h2><span class="muted">${globalEdits} change${globalEdits === 1 ? '' : 's'}</span><a class="btn btn--sm btn--primary" href="#/pages/edit?p=/">Edit</a></div>
        <div class="card__b muted" style="padding-top:12px;padding-bottom:12px">Text in these areas appears on every page. Edit it from any page; the change applies everywhere.</div></section>
      <section class="card"><div class="scroll"><table class="table"><thead><tr><th>Page</th><th>Search listing</th><th class="num">Text changes</th><th></th></tr></thead>
      <tbody>${Object.entries(groups).map(([g, ps]) => `<tr class="grp"><td colspan="4" class="muted" style="font-size:11.5px;letter-spacing:.08em;text-transform:uppercase;font-weight:600;background:#fcfbf8">${e(SECTION_NAMES[g] || g)}</td></tr>` + ps.map((p) => `
        <tr data-q="${e((p.title + ' ' + p.path).toLowerCase())}"><td><a class="title" href="#/pages/edit?p=${encodeURIComponent(p.path)}">${e(p.title.split(' | ')[0])}</a><div class="sub mono">${e(p.path)}</div></td>
          <td>${p.seoTitle || p.seoDescription ? '<span class="pill pill--gold">Custom</span>' : '<span class="muted">Default</span>'}${p.hidden ? ' <span class="pill pill--plain">Hidden from search</span>' : ''}</td>
          <td class="num">${p.edits || '<span class="muted">–</span>'}</td>
          <td class="acts"><a class="btn btn--sm btn--primary" href="#/pages/edit?p=${encodeURIComponent(p.path)}">Edit</a> <a class="btn btn--sm btn--ghost btn--icon" title="View on the website" href="${SITE_ORIGIN}${p.path === '/' ? '/' : p.path}" target="_blank" rel="noopener">${ICON.ext}</a></td></tr>`).join('')).join('')}</tbody></table></div></section>`;
    $('.search input', view).addEventListener('input', (ev) => {
      const q = ev.target.value.trim().toLowerCase();
      $$('tbody tr', view).forEach((tr) => { tr.hidden = !!q && (tr.classList.contains('grp') || !tr.dataset.q.includes(q)); });
    });
  }

  async function pageEditor(view, path) {
    const { pages: list } = await api('pages');
    const page = list.find((p) => p.path === path);
    if (!page) { toast('That page does not exist.', true); location.hash = '#/pages'; return; }
    header(page.title.split(' | ')[0], `<a class="btn" href="${SITE_ORIGIN}${path}" target="_blank" rel="noopener">${ICON.ext} View live</a>`, ['#/pages', 'Pages']);
    view.innerHTML = `<div class="pe">
      <div class="pe__stage">
        <div class="pe__bar">
          <select class="input" style="max-width:260px;min-height:34px;padding:4px 10px" aria-label="Page">${list.map((p) => `<option value="${e(p.path)}" ${p.path === path ? 'selected' : ''}>${e(p.title.split(' | ')[0])}</option>`).join('')}</select>
          <span class="grow"></span>
          <div class="seg" role="group" aria-label="Screen size"><button data-w="100%" class="on" title="Desktop">${ICON.desktop}</button><button data-w="820px" title="Tablet">${ICON.tablet}</button><button data-w="390px" title="Phone">${ICON.phone}</button></div>
          <button class="btn btn--sm btn--ghost btn--icon" id="reload" title="Reload">${ICON.reload}</button>
        </div>
        <div class="pe__frame"><iframe title="Page preview" src="/preview${path === '/' ? '/' : path}?edit=1"></iframe></div>
      </div>
      <aside class="pe__side">
        <div class="tip"><b>Click any text on the page to change it.</b> Use <span class="kbd">⌘B</span> and <span class="kbd">⌘I</span> for bold and italic, and <span class="kbd">Enter</span> to save. Text in the header, menu and footer changes on every page.</div>
        <h3>Search listing</h3>
        <form id="seo">
          <label class="field"><span>Title <i class="count-hint"></i></span><input name="title" maxlength="120" value="${e(page.seoTitle)}" placeholder="${e(page.title)}"></label>
          <label class="field"><span>Description <i class="count-hint"></i></span><textarea name="description" maxlength="320" rows="3" placeholder="${e(page.description)}">${e(page.seoDescription)}</textarea></label>
          <div id="serp"></div>
          <div class="row" style="margin-top:12px"><button class="btn btn--sm btn--primary" type="submit">Save search listing</button><small class="muted">Empty fields use the page’s default.</small></div>
        </form>
        <h3>Text changes <span id="nchanges"></span></h3>
        <ul class="changes" id="changes"></ul>
      </aside></div>`;
    view.classList.add('view--flush');
    const iframe = $('iframe', view);
    $('select', view).onchange = (ev) => { location.hash = '#/pages/edit?p=' + encodeURIComponent(ev.target.value); };
    $$('.seg button', view).forEach((b) => (b.onclick = () => { $$('.seg button', view).forEach((x) => x.classList.toggle('on', x === b)); iframe.style.width = b.dataset.w; }));
    $('#reload').onclick = () => iframe.contentWindow.location.reload();

    const seoForm = $('#seo'), seo = seoForm.elements;
    const upd = () => { $('#serp').innerHTML = serp(seo.title.value || page.title, 'polleywealth.com' + (path === '/' ? '' : path), seo.description.value || page.description); };
    counter(seo.title, 60); counter(seo.description, 160); seoForm.addEventListener('input', upd); upd();
    seoForm.addEventListener('submit', (ev) => { ev.preventDefault(); busy($('button', seoForm), async () => { await api('page-meta', { method: 'PUT', body: { path, title: seo.title.value, description: seo.description.value } }); toast('Search listing saved.'); }); });

    async function loadChanges() {
      const { overrides } = await api('overrides?page=' + encodeURIComponent(path));
      $('#nchanges').textContent = overrides.length ? `(${overrides.length})` : '';
      $('#changes').innerHTML = overrides.length ? overrides.map((o) => `<li><del>${e(plain(o.original).slice(0, 160))}</del><ins>${e(plain(o.replacement).slice(0, 160))}</ins>
        <div class="row"><span>${o.page === '*' ? 'Every page' : 'This page'} · ${ago(o.updated_at)}</span><span class="grow"></span><button class="btn btn--sm btn--ghost" data-revert="${o.id}">Revert</button></div></li>`).join('')
        + `<li style="background:none;border:0;padding:4px 0"><button class="btn btn--sm btn--danger" id="revert-all" ${overrides.some((o) => o.page === path) ? '' : 'hidden'}>Revert all changes on this page</button></li>`
        : '<li class="muted" style="background:none;border:0;padding:0">No text has been changed on this page yet.</li>';
    }
    $('#changes').addEventListener('click', async (ev) => {
      const b = ev.target.closest('[data-revert]');
      if (b) return busy(b, async () => { await api('overrides/' + b.dataset.revert, { method: 'DELETE' }); toast('Change reverted.'); await loadChanges(); iframe.contentWindow.location.reload(); });
      if (ev.target.id === 'revert-all' && (await confirmBox('Revert this page?', 'Every text change on this page goes back to the original wording. Changes to the header, menu and footer stay.', { ok: 'Revert all', danger: true }))) {
        busy(ev.target, async () => { await api('overrides/page?page=' + encodeURIComponent(path), { method: 'DELETE' }); toast('Page reverted.'); await loadChanges(); iframe.contentWindow.location.reload(); });
      }
    });
    const onMsg = (ev) => {
      if (ev.origin !== location.origin || !ev.data || !ev.data.pwm) return;
      if (ev.data.pwm === 'saved') loadChanges();
      if (ev.data.pwm === 'signin') showLogin('Your session has ended. Sign in again.');
      if (ev.data.pwm === 'nav') {
        const to = ev.data.path.replace(/\/$/, '') || '/';
        if (list.some((p) => p.path === to)) location.hash = '#/pages/edit?p=' + encodeURIComponent(to);
        else if (to.startsWith('/blog/f/')) location.hash = '#/blog/' + encodeURIComponent(to.slice(8));
        else toast('That link goes to ' + to);
      }
    };
    window.addEventListener('message', onMsg);
    cleanup = () => window.removeEventListener('message', onMsg);
    await loadChanges();
  }

  /* ---------------- articles ---------------- */
  async function blog(view, parts) {
    if (parts[0]) return postEditor(view, parts[0] === 'new' ? null : parts[0]);
    header('Inside Wealth', `<a class="btn btn--primary" href="#/blog/new">${ICON.plus} New article</a>`);
    const { posts, topics } = await api('posts');
    let filter = 'all', q = '', topic = '';
    view.innerHTML = `<div class="toolbar">
        <label class="search">${ICON.search}<input class="input" type="search" placeholder="Search articles" aria-label="Search articles"></label>
        <div class="seg" role="group"><button data-f="all" class="on">All <span class="muted">${posts.length}</span></button><button data-f="published">Published</button><button data-f="draft">Drafts <span class="muted">${posts.filter((p) => p.status === 'draft').length}</span></button></div>
        <select class="input" style="width:auto;min-height:36px;padding:4px 10px" aria-label="Topic"><option value="">All topics</option>${topics.map((t) => `<option>${e(t)}</option>`).join('')}</select>
      </div>
      <section class="card"><div class="scroll"><table class="table"><thead><tr><th style="width:64px"></th><th>Article</th><th>Status</th><th>Date</th><th></th></tr></thead><tbody id="rows"></tbody></table></div><div id="none" class="empty" hidden><b>No articles match</b>Try another search.</div></section>`;
    const draw = () => {
      const rows = posts.filter((p) => (filter === 'all' || p.status === filter) && (!topic || p.categories.includes(topic)) && (!q || (p.title + ' ' + p.excerpt).toLowerCase().includes(q)));
      $('#rows').innerHTML = rows.map((p) => `<tr>
        <td>${p.image ? `<img src="${e(p.image.src)}" alt="" loading="lazy" style="width:56px;height:40px;object-fit:cover;border-radius:4px">` : '<div style="width:56px;height:40px;border-radius:4px;background:var(--stone)"></div>'}</td>
        <td><a class="title" href="#/blog/${encodeURIComponent(p.slug)}">${e(p.title)}</a><div class="sub">${e(p.categories.join(' · ') || 'No topic')} · ${p.minutes} min read</div></td>
        <td>${p.status === 'published' ? '<span class="pill pill--green">Published</span>' : '<span class="pill pill--gold">Draft</span>'}</td>
        <td style="white-space:nowrap">${day(p.date)}</td>
        <td class="acts"><a class="btn btn--sm" href="#/blog/${encodeURIComponent(p.slug)}">Edit</a> <a class="btn btn--sm btn--ghost btn--icon" title="${p.status === 'published' ? 'View' : 'Preview'}" target="_blank" rel="noopener" href="${p.status === 'published' ? SITE_ORIGIN : ''}${p.status === 'published' ? '' : '/preview'}/blog/f/${encodeURIComponent(p.slug)}">${ICON.eye}</a></td></tr>`).join('');
      $('#none').hidden = rows.length > 0;
    };
    $('.search input', view).oninput = (ev) => { q = ev.target.value.trim().toLowerCase(); draw(); };
    $('select', view).onchange = (ev) => { topic = ev.target.value; draw(); };
    $$('.seg button', view).forEach((b) => (b.onclick = () => { filter = b.dataset.f; $$('.seg button', view).forEach((x) => x.classList.toggle('on', x === b)); draw(); }));
    draw();
  }

  async function postEditor(view, slug) {
    const { post: loaded, topics } = slug ? await api('posts/' + encodeURIComponent(slug)) : { post: null, topics: (await api('posts')).topics };
    const post = loaded || { slug: '', title: '', date: new Date().toISOString().slice(0, 10), categories: [], excerpt: '', image: null, html: '', status: 'draft', seoTitle: '', seoDescription: '' };
    const isNew = !loaded;
    let slugTouched = !isNew;
    let image = post.image;
    const allTopics = [...new Set([...topics, ...post.categories])];
    header(isNew ? 'New article' : post.title, `<span class="save-state" id="state"></span>
      ${isNew ? '' : `<a class="btn" id="preview" target="_blank" rel="noopener" href="/preview/blog/f/${encodeURIComponent(post.slug)}">${ICON.eye} Preview</a>`}
      <button class="btn" id="save-draft">${post.status === 'published' ? 'Unpublish' : 'Save draft'}</button>
      <button class="btn btn--gold" id="publish">${post.status === 'published' ? 'Update' : 'Publish'}</button>`, ['#/blog', 'Inside Wealth']);
    view.innerHTML = `<div class="editor">
      <div>
        <input class="input input--lg" id="ptitle" placeholder="Article title" value="${e(post.title)}" aria-label="Title" maxlength="200">
        <div class="row muted" style="margin:6px 0 18px;font-size:13px">polleywealth.com/blog/f/<input class="input mono" id="slug" value="${e(post.slug)}" style="min-height:28px;padding:2px 8px;width:auto;flex:1;max-width:420px" aria-label="Web address"></div>
        <div class="rte">
          <div class="rte__bar" id="bar">
            <select id="block" aria-label="Text style"><option value="p">Paragraph</option><option value="h2">Heading</option><option value="h3">Subheading</option><option value="h4">Small heading</option><option value="blockquote">Quote</option></select>
            <span class="sep"></span>
            <button data-cmd="bold" title="Bold (⌘B)">${ICON.bold}</button><button data-cmd="italic" title="Italic (⌘I)">${ICON.italic}</button><button data-cmd="link" title="Link (⌘K)">${ICON.link}</button>
            <span class="sep"></span>
            <button data-cmd="insertUnorderedList" title="Bulleted list">${ICON.ul}</button><button data-cmd="insertOrderedList" title="Numbered list">${ICON.ol}</button><button data-cmd="quote" title="Quote">${ICON.quote}</button>
            <button data-cmd="image" title="Image">${ICON.image}</button><button data-cmd="insertHorizontalRule" title="Divider">${ICON.hr}</button>
            <span class="sep"></span>
            <button data-cmd="removeFormat" title="Clear formatting">${ICON.clear}</button><button data-cmd="undo" title="Undo">${ICON.undo}</button><button data-cmd="redo" title="Redo">${ICON.redo}</button>
            <span class="grow"></span><button data-cmd="source" title="Edit HTML">${ICON.code} HTML</button>
          </div>
          <div class="rte__doc" id="doc" contenteditable="true" spellcheck="true"></div>
          <textarea class="rte__src" id="src" hidden spellcheck="false" aria-label="HTML"></textarea>
        </div>
      </div>
      <aside class="editor__side">
        <section class="card"><div class="card__b">
          <div class="row" style="margin-bottom:14px"><span class="label grow">Status</span>${post.status === 'published' ? '<span class="pill pill--green">Published</span>' : '<span class="pill pill--gold">Draft</span>'}</div>
          <label class="field"><span>Date</span><input type="date" id="date" value="${e(post.date)}"></label>
          <div class="field"><span>Cover image</span><div class="cover" id="cover" tabindex="0" role="button"></div><div class="row" style="margin-top:6px"><button class="btn btn--sm" id="cover-pick">Choose</button><button class="btn btn--sm btn--ghost" id="cover-rm">Remove</button></div></div>
          <div class="field"><span>Topics</span><div class="topics" id="topics">${allTopics.map((t) => `<label><input type="checkbox" value="${e(t)}" ${post.categories.includes(t) ? 'checked' : ''}>${e(t)}</label>`).join('')}</div></div>
          <label class="field" style="margin-bottom:0"><span>Summary <i class="count-hint"></i></span><textarea id="excerpt" rows="4" maxlength="400" placeholder="Shown in article lists. Leave empty to use the opening lines.">${e(post.excerpt)}</textarea></label>
        </div></section>
        <section class="card"><div class="card__h"><h2>Search listing</h2></div><div class="card__b">
          <label class="field"><span>Title <i class="count-hint"></i></span><input id="seo-title" maxlength="120" value="${e(post.seoTitle)}" placeholder="Same as the article title"></label>
          <label class="field"><span>Description <i class="count-hint"></i></span><textarea id="seo-desc" rows="3" maxlength="320" placeholder="Same as the summary">${e(post.seoDescription)}</textarea></label>
          <div id="serp"></div>
        </div></section>
        ${isNew ? '' : `<section class="card"><div class="card__h"><h2>Earlier versions</h2></div><div class="card__b" style="padding-top:8px"><ul class="revs" id="revs"><li class="muted">Loading…</li></ul></div></section>
        <button class="btn btn--danger" id="delete">${ICON.trash} Delete article</button>`}
      </aside></div>`;

    const doc = $('#doc'), src = $('#src'), title = $('#ptitle'), slugIn = $('#slug');
    doc.innerHTML = post.html;
    document.execCommand('defaultParagraphSeparator', false, 'p');
    let saved = snapshot();
    const state = $('#state');
    function snapshot() { return JSON.stringify(collect()); }
    function collect() {
      return {
        title: title.value.trim(), slug: slugIn.value.trim(), date: $('#date').value, html: src.hidden ? doc.innerHTML : src.value,
        categories: $$('#topics input:checked').map((i) => i.value), excerpt: $('#excerpt').value.trim(), image,
        seoTitle: $('#seo-title').value.trim(), seoDescription: $('#seo-desc').value.trim(),
      };
    }
    const mark = () => {
      const changed = snapshot() !== saved;
      dirty = changed ? 'This article has unsaved changes.' : null;
      state.textContent = changed ? 'Unsaved changes' : '';
    };
    view.addEventListener('input', mark);
    view.addEventListener('change', mark);

    title.addEventListener('input', () => { if (!slugTouched) slugIn.value = slugify(title.value); });
    slugIn.addEventListener('input', () => { slugTouched = true; });
    slugIn.addEventListener('blur', () => { slugIn.value = slugify(slugIn.value) || slugify(title.value); mark(); });

    const drawCover = () => { $('#cover').innerHTML = image ? `<img src="${e(image.src)}" alt="">` : '<span>Choose a cover image</span>'; $('#cover-rm').hidden = !image; };
    drawCover();
    const pickCover = async () => { const m = await mediaPicker('image'); if (m) { image = { src: m.url, w: m.w, h: m.h }; drawCover(); mark(); } };
    $('#cover').onclick = pickCover; $('#cover-pick').onclick = pickCover;
    $('#cover').onkeydown = (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); pickCover(); } };
    $('#cover-rm').onclick = () => { image = null; drawCover(); mark(); };

    const updSerp = () => {
      const d = collect();
      $('#serp').innerHTML = serp((d.seoTitle || d.title || 'Article title') + ' | Polley Wealth Management', 'polleywealth.com/blog/f/' + (d.slug || slugify(d.title)), d.seoDescription || d.excerpt || plain(d.html).slice(0, 160));
    };
    counter($('#excerpt'), 190); counter($('#seo-title'), 60); counter($('#seo-desc'), 160);
    view.addEventListener('input', updSerp); updSerp();

    /* toolbar */
    const exec = (cmd, val = null) => { doc.focus(); document.execCommand(cmd, false, val); mark(); syncBar(); };
    function syncBar() {
      if (!src.hidden) return;
      const b = (document.queryCommandValue('formatBlock') || 'p').toLowerCase();
      $('#block').value = ['h2', 'h3', 'h4', 'blockquote'].includes(b) ? b : 'p';
      ['bold', 'italic', 'insertUnorderedList', 'insertOrderedList'].forEach((c) => { const btn = $(`[data-cmd="${c}"]`); if (btn) btn.classList.toggle('on', document.queryCommandState(c)); });
    }
    document.addEventListener('selectionchange', syncBar);
    const prevCleanup = cleanup;
    cleanup = () => { document.removeEventListener('selectionchange', syncBar); if (prevCleanup) prevCleanup(); };
    $('#block').onchange = (ev) => exec('formatBlock', ev.target.value);
    $('#bar').addEventListener('mousedown', (ev) => { if (ev.target.closest('button')) ev.preventDefault(); });
    $('#bar').addEventListener('click', async (ev) => {
      const b = ev.target.closest('button[data-cmd]'); if (!b) return;
      const cmd = b.dataset.cmd;
      if (cmd === 'source') {
        if (src.hidden) { src.value = prettyHtml(doc.innerHTML); src.hidden = false; doc.hidden = true; b.classList.add('on'); src.focus(); }
        else { doc.innerHTML = src.value; src.hidden = true; doc.hidden = false; b.classList.remove('on'); }
        $$('#bar button:not([data-cmd=source]), #bar select').forEach((x) => (x.disabled = !src.hidden));
        return;
      }
      if (cmd === 'link') return addLink();
      if (cmd === 'quote') return exec('formatBlock', document.queryCommandValue('formatBlock') === 'blockquote' ? 'p' : 'blockquote');
      if (cmd === 'image') {
        const sel = saveSel();
        const m = await mediaPicker('image');
        if (!m) return;
        restoreSel(sel);
        const alt = prompt('Describe the image for people who cannot see it (alt text):', m.name.replace(/\.[a-z]+$/i, '').replace(/[-_]+/g, ' ')) ?? '';
        exec('insertHTML', `<figure><img src="${e(m.url)}" alt="${e(alt)}"${m.w ? ` width="${m.w}" height="${m.h}"` : ''} loading="lazy"></figure><p><br></p>`);
        return;
      }
      exec(cmd);
    });
    function saveSel() { const s = getSelection(); return s.rangeCount && doc.contains(s.anchorNode) ? s.getRangeAt(0).cloneRange() : null; }
    function restoreSel(r) { doc.focus(); if (r) { const s = getSelection(); s.removeAllRanges(); s.addRange(r); } }
    async function addLink() {
      const sel = saveSel();
      const current = sel && sel.startContainer.parentElement && sel.startContainer.parentElement.closest('a');
      const href = prompt('Link address (https://…, /page, or mailto:…). Leave empty to remove the link.', current ? current.getAttribute('href') : 'https://');
      if (href === null) return;
      restoreSel(sel);
      if (!href.trim() || href.trim() === 'https://') return exec('unlink');
      if (sel && sel.collapsed && !current) exec('insertHTML', `<a href="${e(href.trim())}">${e(href.trim())}</a>`);
      else exec('createLink', href.trim());
    }
    doc.addEventListener('keydown', (ev) => {
      if ((ev.metaKey || ev.ctrlKey) && ev.key.toLowerCase() === 'k') { ev.preventDefault(); addLink(); }
    });
    doc.addEventListener('paste', (ev) => {
      const html = ev.clipboardData.getData('text/html');
      const text = ev.clipboardData.getData('text/plain');
      ev.preventDefault();
      if (html) exec('insertHTML', cleanPaste(html));
      else exec('insertHTML', text.split(/\n{2,}/).map((p) => `<p>${e(p).replace(/\n/g, '<br>')}</p>`).join(''));
    });
    doc.addEventListener('drop', (ev) => { if (ev.dataTransfer.files.length) { ev.preventDefault(); toast('Add images with the image button, so they are stored in the media library.'); } });

    /* saving */
    async function save(status, btn) {
      const d = collect();
      if (!d.title) { toast('Give the article a title first.', true); title.focus(); return; }
      if (status === 'published' && !plain(d.html)) { toast('Write the article before publishing it.', true); return; }
      await busy(btn, async () => {
        const res = await api(isNew ? 'posts' : 'posts/' + encodeURIComponent(post.slug), { method: isNew ? 'POST' : 'PUT', body: { ...d, status } });
        dirty = null;
        saved = snapshot();
        toast(status === 'published' ? (post.status === 'published' ? 'Article updated on the website.' : 'Article published.') : post.status === 'published' ? 'Article unpublished. It is now a draft.' : 'Draft saved.');
        if (isNew || res.slug !== post.slug || res.status !== post.status) { location.hash = '#/blog/' + encodeURIComponent(res.slug); if (!isNew && res.slug === post.slug) route(); }
        else { state.textContent = 'Saved'; loadRevs(); }
      });
    }
    $('#publish').onclick = (ev) => save('published', ev.currentTarget);
    $('#save-draft').onclick = async (ev) => {
      const btn = ev.currentTarget;
      if (post.status === 'published' && !(await confirmBox('Unpublish this article?', 'It will be removed from the website and kept as a draft. Visitors to its address will see “page not found”.', { ok: 'Unpublish', danger: true }))) return;
      save('draft', btn);
    };
    const onKey = (ev) => { if ((ev.metaKey || ev.ctrlKey) && ev.key.toLowerCase() === 's') { ev.preventDefault(); save(post.status, post.status === 'published' ? $('#publish') : $('#save-draft')); } };
    document.addEventListener('keydown', onKey);
    const c2 = cleanup; cleanup = () => { document.removeEventListener('keydown', onKey); c2(); };

    async function loadRevs() {
      if (isNew) return;
      const { revisions } = await api('posts/' + encodeURIComponent(post.slug) + '/revisions');
      $('#revs').innerHTML = revisions.length ? revisions.map((r) => `<li><span>${fullTime(r.saved_at)}<br><small class="muted">${e(r.title.slice(0, 50))}</small></span><button class="btn btn--sm" data-rev="${r.id}">Restore</button></li>`).join('') : '<li class="muted">Earlier versions appear here each time you save a change to the text.</li>';
    }
    if (!isNew) {
      loadRevs();
      $('#revs').onclick = async (ev) => {
        const b = ev.target.closest('[data-rev]'); if (!b) return;
        if (!(await confirmBox('Restore this version?', 'The title and text go back to this version. The current text is kept as an earlier version, so you can undo this.', { ok: 'Restore' }))) return;
        busy(b, async () => { await api('posts/' + encodeURIComponent(post.slug) + '/restore', { method: 'POST', body: { revision: Number(b.dataset.rev) } }); dirty = null; toast('Earlier version restored.'); route(); });
      };
      $('#delete').onclick = async (ev) => {
        if (!(await confirmBox('Delete this article?', `“${e(post.title)}” and its earlier versions will be deleted permanently. This cannot be undone. To take it off the website but keep it, unpublish it instead.`, { ok: 'Delete permanently', danger: true }))) return;
        busy(ev.currentTarget, async () => { await api('posts/' + encodeURIComponent(post.slug), { method: 'DELETE' }); dirty = null; toast('Article deleted.'); location.hash = '#/blog'; });
      };
    }
    if (isNew) title.focus();
  }

  function cleanPaste(html) {
    const d = new DOMParser().parseFromString(html, 'text/html');
    d.querySelectorAll('script,style,meta,link,title,iframe,object,embed,form,input,button,svg,o\\:p').forEach((n) => n.remove());
    const keep = { A: ['href'], IMG: ['src', 'alt'] };
    d.body.querySelectorAll('*').forEach((n) => {
      for (const a of [...n.attributes]) if (!(keep[n.tagName] || []).includes(a.name)) n.removeAttribute(a.name);
    });
    d.body.querySelectorAll('span,font,div,section,article,main,header,footer').forEach((n) => {
      if (n.tagName === 'DIV' && !n.querySelector('p,div,ul,ol,h1,h2,h3,h4,table')) { const p = d.createElement('p'); p.append(...n.childNodes); n.replaceWith(p); }
      else n.replaceWith(...n.childNodes);
    });
    d.body.querySelectorAll('h1').forEach((n) => { const h = d.createElement('h2'); h.append(...n.childNodes); n.replaceWith(h); });
    d.body.querySelectorAll('p').forEach((p) => { if (!p.textContent.trim() && !p.querySelector('img')) p.remove(); });
    return d.body.innerHTML;
  }
  function prettyHtml(html) {
    return html.replace(/\s*(<\/?(?:p|h[1-6]|ul|ol|li|blockquote|figure|figcaption|table|thead|tbody|tr|hr)\b[^>]*>)\s*/gi, (m, tag) => (/^<\//.test(tag) || /^<(li|tr|figcaption)/i.test(tag) ? '' : '\n') + tag).replace(/(<\/(?:p|h[1-6]|ul|ol|blockquote|figure|table)>)/gi, '$1\n').trim();
  }

  /* ---------------- media ---------------- */
  async function upload(files, onDone) {
    for (const file of files) {
      const form = new FormData();
      form.append('file', file);
      if (file.type.startsWith('image/')) {
        try { const bmp = await createImageBitmap(file); form.append('w', bmp.width); form.append('h', bmp.height); bmp.close(); } catch { /* size unknown */ }
      }
      toast(`Uploading ${file.name}…`);
      try { const r = await api('media', { method: 'POST', form }); onDone && onDone(r); } catch (err) { fail(err); }
    }
  }
  const thumb = (m) => m.type === 'application/pdf' ? '<div class="mitem__img">PDF</div>' : `<div class="mitem__img" style="background-image:url('${e(m.url)}')"></div>`;

  async function media(view) {
    header('Media', `<label class="btn btn--primary">${ICON.plus} Upload<input type="file" hidden multiple accept="image/jpeg,image/png,image/webp,image/gif,image/avif,application/pdf"></label>`);
    view.innerHTML = `<div class="drop" id="drop"><b>Drop images or PDFs here to upload</b><br>JPG, PNG, WebP, GIF, AVIF or PDF, up to 20 MB each. Use them in articles, as cover images, or link to them as documents.</div><div class="mgrid" id="grid"></div>`;
    const load = async () => {
      const { media: list } = await api('media');
      $('#grid').innerHTML = list.length ? list.map((m) => `<div class="mitem">${thumb(m)}<div class="mitem__b"><b title="${e(m.name)}">${e(m.name || m.key)}</b><span>${m.w ? `${m.w} × ${m.h} · ` : ''}${size(m.size || 0)} · ${ago(m.at)}</span></div>
        <div class="mitem__a"><button class="btn btn--sm grow" data-copy="${e(m.url)}">${ICON.copy} Copy link</button><a class="btn btn--sm btn--icon btn--ghost" href="${e(m.url)}" target="_blank" rel="noopener" title="Open">${ICON.ext}</a><button class="btn btn--sm btn--icon btn--ghost btn--danger" data-del="${e(m.key)}" data-name="${e(m.name)}" title="Delete">${ICON.trash}</button></div></div>`).join('')
        : '<div class="empty" style="grid-column:1/-1"><b>No files yet</b>Uploaded images and documents appear here.</div>';
    };
    const add = (files) => upload([...files], () => { toast('Uploaded.'); load(); });
    $('#actions input').onchange = (ev) => { add(ev.target.files); ev.target.value = ''; };
    dropZone($('#drop'), add);
    $('#grid').onclick = async (ev) => {
      const c = ev.target.closest('[data-copy]');
      if (c) { await navigator.clipboard.writeText(SITE_ORIGIN + c.dataset.copy); toast('Link copied.'); return; }
      const d = ev.target.closest('[data-del]');
      if (d && (await confirmBox('Delete this file?', `“${e(d.dataset.name)}” will be deleted permanently. Pages and articles that use it will show a broken image or link. This cannot be undone.`, { ok: 'Delete permanently', danger: true }))) {
        busy(d, async () => { await api('media/' + d.dataset.del.split('/').map(encodeURIComponent).join('/'), { method: 'DELETE' }); toast('File deleted.'); load(); });
      }
    };
    await load();
  }
  function dropZone(el, onFiles) {
    const target = el;
    ['dragenter', 'dragover'].forEach((t) => target.addEventListener(t, (ev) => { ev.preventDefault(); target.classList.add('over'); }));
    ['dragleave', 'drop'].forEach((t) => target.addEventListener(t, () => target.classList.remove('over')));
    target.addEventListener('drop', (ev) => { ev.preventDefault(); if (ev.dataTransfer.files.length) onFiles(ev.dataTransfer.files); });
  }
  function mediaPicker(kind) {
    return new Promise((resolve) => {
      let picked = null;
      const accept = kind === 'pdf' ? 'application/pdf' : 'image/jpeg,image/png,image/webp,image/gif,image/avif';
      const d = dialog(`<div class="dlg__h"><h2>${kind === 'pdf' ? 'Choose a document' : 'Choose an image'}</h2><label class="btn btn--sm btn--primary">${ICON.plus} Upload<input type="file" hidden accept="${accept}"></label></div>
        <div class="dlg__b"><div class="drop" style="padding:16px">Drop a file here to upload it</div><div class="mgrid" id="pick"><span class="spinner"></span></div></div>
        <div class="dlg__f"><button class="btn" value="cancel">Cancel</button></div>`, 'wide');
      const load = async () => {
        const { media: list } = await api('media');
        const items = list.filter((m) => (kind === 'pdf' ? m.type === 'application/pdf' : m.type.startsWith('image/')));
        $('#pick', d).innerHTML = items.length ? items.map((m, i) => `<button class="mitem" data-i="${i}">${thumb(m)}<div class="mitem__b"><b>${e(m.name)}</b><span>${m.w ? `${m.w} × ${m.h}` : size(m.size)}</span></div></button>`).join('') : '<div class="empty" style="grid-column:1/-1">Upload a file to use it here.</div>';
        $('#pick', d).onclick = (ev) => { const b = ev.target.closest('[data-i]'); if (b) { picked = items[Number(b.dataset.i)]; d.close(); } };
      };
      const add = (files) => upload([...files], (r) => { picked = r; d.close(); });
      $('input[type=file]', d).onchange = (ev) => add(ev.target.files);
      dropZone($('.drop', d), add);
      $('[value=cancel]', d).onclick = () => d.close();
      d.addEventListener('close', () => resolve(picked));
      load().catch(fail);
    });
  }

  /* ---------------- inbox ---------------- */
  async function inbox(view, parts) {
    header('Inbox', `<a class="btn" href="/api/admin/submissions/export">${ICON.download} Export CSV</a>`);
    const { submissions } = await api('submissions');
    let filter = 'all', current = parts[0] ? Number(parts[0]) : null;
    view.innerHTML = `<div class="toolbar"><div class="seg" role="group"><button data-f="all" class="on">All</button><button data-f="unread">Unread</button><button data-f="starred">Starred</button></div>
      <label class="search">${ICON.search}<input class="input" type="search" placeholder="Search messages" aria-label="Search messages"></label></div>
      <section class="card inbox"><div class="inbox__list" id="list"></div><div class="inbox__read" id="read"></div></section>`;
    let q = '';
    const text = (m) => m.data.map(([k, v]) => `${k} ${v}`).join(' ').toLowerCase();
    const preview = (m) => (m.data.find(([k]) => /message|question|note|help|interest/i.test(k)) || m.data[m.data.length - 1] || ['', ''])[1];
    const drawList = () => {
      const rows = submissions.filter((m) => (filter === 'all' || (filter === 'unread' ? !m.read : m.starred)) && (!q || text(m).includes(q)));
      $('#list').innerHTML = rows.length ? rows.map((m) => `<button class="msg ${m.read ? '' : 'unread'} ${m.id === current ? 'on' : ''}" data-id="${m.id}"><b>${m.starred ? ICON.starOn.replace('<svg', '<svg style="width:14px;height:14px"') : ''}${e(m.name || m.email || 'A visitor')}<time>${ago(m.created_at)}</time></b><span>${e(m.form)}</span><span>${e(preview(m))}</span></button>`).join('')
        : '<div class="empty"><b>Nothing here</b>Messages from the website’s forms arrive in this inbox.</div>';
    };
    const drawRead = async () => {
      const m = submissions.find((x) => x.id === current);
      if (!m) { $('#read').innerHTML = `<div class="empty" style="padding-top:120px"><b>${submissions.length ? 'Select a message' : 'No messages yet'}</b>${submissions.length ? '' : 'When a visitor sends a form on the website, it appears here.'}</div>`; return; }
      $('#read').innerHTML = `<div class="row" style="margin-bottom:6px"><span class="pill pill--plain">${e(m.form)}</span><span class="grow"></span>
          <button class="btn btn--sm btn--ghost btn--icon" id="star" title="${m.starred ? 'Unstar' : 'Star'}">${m.starred ? ICON.starOn : ICON.star}</button>
          <button class="btn btn--sm" id="unread-btn">Mark unread</button>
          <button class="btn btn--sm btn--danger btn--icon" id="del" title="Delete">${ICON.trash}</button></div>
        <h2>${e(m.name || m.email || 'A visitor')}</h2><p class="muted">${fullTime(m.created_at)}${m.page ? ` · sent from <a href="${SITE_ORIGIN}${e(m.page)}" target="_blank" rel="noopener">${e(m.page)}</a>` : ''}</p>
        <dl>${m.data.map(([k, v]) => `<dt>${e(k)}</dt><dd>${/email/i.test(k) ? `<a href="mailto:${e(v)}">${e(v)}</a>` : /phone/i.test(k) ? `<a href="tel:${e(v.replace(/[^\d+]/g, ''))}">${e(v)}</a>` : e(v)}</dd>`).join('')}</dl>
        ${m.email ? `<a class="btn btn--primary" href="mailto:${e(m.email)}?subject=${encodeURIComponent('Re: your message to Polley Wealth Management')}">${ICON.mail} Reply by email</a>` : ''}`;
      $('#star').onclick = async () => { m.starred = m.starred ? 0 : 1; await api('submissions/' + m.id, { method: 'PUT', body: { starred: !!m.starred } }).catch(fail); drawList(); drawRead(); };
      $('#unread-btn').onclick = async () => { m.read = 0; await api('submissions/' + m.id, { method: 'PUT', body: { read: false } }).catch(fail); current = null; history.replaceState(null, '', '#/inbox'); lastHash = location.hash; drawList(); drawRead(); refreshUnread(); };
      $('#del').onclick = async () => {
        if (!(await confirmBox('Delete this message?', 'The message is deleted permanently. This cannot be undone. Export the inbox first if you need a copy.', { ok: 'Delete permanently', danger: true }))) return;
        await api('submissions/' + m.id, { method: 'DELETE' }).catch(fail);
        submissions.splice(submissions.indexOf(m), 1); current = null; history.replaceState(null, '', '#/inbox'); lastHash = location.hash; drawList(); drawRead(); refreshUnread(); toast('Message deleted.');
      };
      if (!m.read) { m.read = 1; api('submissions/' + m.id, { method: 'PUT', body: { read: true } }).then(refreshUnread).catch(fail); drawList(); }
    };
    $('#list').onclick = (ev) => { const b = ev.target.closest('[data-id]'); if (!b) return; current = Number(b.dataset.id); history.replaceState(null, '', '#/inbox/' + current); lastHash = location.hash; drawList(); drawRead(); };
    $$('.seg button', view).forEach((b) => (b.onclick = () => { filter = b.dataset.f; $$('.seg button', view).forEach((x) => x.classList.toggle('on', x === b)); drawList(); }));
    $('.search input', view).oninput = (ev) => { q = ev.target.value.trim().toLowerCase(); drawList(); };
    drawList(); drawRead();
  }

  /* ---------------- settings ---------------- */
  const TABS = [['contact', 'Contact & hours'], ['footer', 'Footer'], ['documents', 'Documents'], ['banner', 'Announcement bar'], ['integrations', 'Analytics & alerts'], ['security', 'Security']];
  async function settings(view, parts) {
    const tab = TABS.some((t) => t[0] === parts[0]) ? parts[0] : 'contact';
    header('Site settings');
    const { values: v, webhook, passcodeChanged } = await api('settings');
    const rows = (name, list, a, b, urlish) => `<div class="list-rows" data-rows="${name}">${list.map(([x, y]) => rowHtml(x, y, a, b)).join('')}</div><button class="btn btn--sm" type="button" data-add="${name}" data-a="${e(a)}" data-b="${e(b)}">${ICON.plus} Add</button>${urlish ? '' : ''}`;
    const rowHtml = (x, y, a, b) => `<div class="lr"><input class="input" value="${e(x)}" placeholder="${e(a)}" aria-label="${e(a)}"><input class="input" value="${e(y)}" placeholder="${e(b)}" aria-label="${e(b)}"><button class="btn btn--icon btn--ghost" type="button" data-rm title="Remove">${ICON.trash}</button></div>`;
    const readRows = (name) => $$(`[data-rows="${name}"] .lr`, view).map((r) => $$('input', r).map((i) => i.value.trim())).filter(([a, b]) => a || b);
    const B = v.banner || {};
    const body = {
      contact: `<div class="grid2"><label class="field"><span>Firm name</span><input name="name" value="${e(v.name)}"></label><label class="field"><span>Email</span><input name="email" type="email" value="${e(v.email)}"></label>
        <label class="field"><span>Phone</span><input name="phone" value="${e(v.phone)}"><small>Shown as written. Links dial the digits.</small></label><label class="field"><span>Booking link</span><input name="book" value="${e(v.book)}"><small>Where “Book a meeting” buttons go.</small></label></div>
        <label class="field"><span>Office address</span><textarea name="address" rows="3">${e(v.address.join('\n'))}</textarea><small>One line per row.</small></label>
        <div class="field"><span>Office hours</span>${rows('hours', v.hours, 'Days', 'Hours')}<small>Write “Closed” to list a day as closed.</small></div>
        <div class="field"><span>Social profiles</span>${rows('social', v.social, 'Network', 'https://…')}</div>`,
      footer: `<label class="field"><span>Short description <i class="count-hint"></i></span><textarea name="blurb" rows="3">${e(v.blurb)}</textarea><small>Under the logo in the footer.</small></label>
        <label class="field"><span>Disclosure text</span><textarea name="legal" rows="6">${e(v.legal)}</textarea><small>At the bottom of every page. Links can be written as &lt;a href="/disclosure"&gt;text&lt;/a&gt;.</small></label>`,
      documents: `<p class="muted" style="margin-bottom:16px">Listed on the Disclosure page. Upload a new PDF, then pick it, to replace a document.</p>
        <div class="list-rows" data-rows="docs">${v.docs.map(([x, y]) => docRow(x, y)).join('')}</div><button class="btn btn--sm" type="button" id="add-doc">${ICON.plus} Add document</button>`,
      banner: `<div class="row" style="margin-bottom:20px"><label class="switch"><input type="checkbox" name="on" ${B.on ? 'checked' : ''}><i></i></label><b>Show the announcement bar on every page</b></div>
        <label class="field"><span>Announcement <i class="count-hint"></i></span><textarea name="btext" rows="2">${e(B.text)}</textarea></label>
        <div class="grid2"><label class="field"><span>Link label (optional)</span><input name="blabel" value="${e(B.label)}" placeholder="Register"></label><label class="field"><span>Link address</span><input name="bhref" value="${e(B.href)}" placeholder="/seminars-on-call"></label></div>
        <div class="field"><span>Preview</span><div class="banner-prev" id="bprev"></div></div>`,
      integrations: `<label class="field"><span>Google Analytics measurement ID</span><input name="analytics" value="${e(v.analytics)}" placeholder="G-XXXXXXXXXX"><small>Adds Google Analytics to every page. Leave empty for none.</small></label>
        <label class="field"><span>New message webhook</span><input name="webhook" value="${e(webhook)}" placeholder="https://hooks.zapier.com/…"><small>Each new form message is also sent here as JSON, for an email, Slack or CRM alert through Zapier, Make or Slack workflows.</small></label>`,
      security: `<form id="pass"><h3 style="font:400 22px var(--serif);margin-bottom:6px">Change passcode</h3><p class="muted" style="margin-bottom:18px">${passcodeChanged ? 'Changing it signs out every other device.' : 'The passcode is still the one set when the panel was installed. Changing it signs out every other device.'}</p>
        <label class="field"><span>Current passcode</span><input type="password" name="current" autocomplete="current-password"></label>
        <div class="grid2"><label class="field"><span>New passcode</span><input type="password" name="next" autocomplete="new-password" minlength="10"><small>At least 10 characters. A short phrase is easiest to remember.</small></label>
        <label class="field"><span>Repeat new passcode</span><input type="password" name="again" autocomplete="new-password"></label></div>
        <button class="btn btn--primary" type="submit">Change passcode</button></form>
        <hr style="border:0;border-top:1px solid var(--line2);margin:32px 0">
        <h3 style="font:400 22px var(--serif);margin-bottom:6px">Sign out everywhere</h3><p class="muted" style="margin-bottom:16px">Ends every session, including this one. Use it if a device was lost or someone else might know the passcode.</p>
        <button class="btn btn--danger" id="everywhere">Sign out on every device</button>
        <p class="muted" style="margin-top:28px;font-size:13px">Sessions last 12 hours. After 5 wrong passcodes, sign-in from that connection pauses for 15 minutes.</p>`,
    }[tab];
    view.innerHTML = `<nav class="tabs">${TABS.map(([k, l]) => `<a href="#/settings/${k}" class="${k === tab ? 'on' : ''}">${l}</a>`).join('')}</nav>
      <section class="card narrow">${tab === 'security' ? `<div class="card__b">${body}</div>` : `<form class="card__b" id="sf" novalidate>${body}<div class="row" style="margin-top:24px"><button class="btn btn--primary" type="submit">Save changes</button><span class="save-state" id="sstate"></span></div></form>`}</section>`;
    const sf = $('#sf');
    const f = sf ? sf.elements : null;
    function docRow(x, y) { return `<div class="lr"><input class="input" value="${e(x)}" placeholder="Document name" aria-label="Document name"><input class="input" value="${e(y)}" placeholder="/docs/file.pdf" aria-label="Link"><span class="row" style="gap:4px;flex-wrap:nowrap"><button class="btn btn--icon btn--ghost" type="button" data-pdf title="Choose an uploaded PDF">${ICON.media}</button><button class="btn btn--icon btn--ghost" type="button" data-rm title="Remove">${ICON.trash}</button></span></div>`; }
    view.addEventListener('click', async (ev) => {
      const add = ev.target.closest('[data-add]');
      if (add) { $(`[data-rows="${add.dataset.add}"]`, view).insertAdjacentHTML('beforeend', rowHtml('', '', add.dataset.a, add.dataset.b)); dirtyOn(); }
      if (ev.target.closest('#add-doc')) { $('[data-rows="docs"]', view).insertAdjacentHTML('beforeend', docRow('', '')); dirtyOn(); }
      const rm = ev.target.closest('[data-rm]');
      if (rm) { rm.closest('.lr').remove(); dirtyOn(); }
      const pdf = ev.target.closest('[data-pdf]');
      if (pdf) { const m = await mediaPicker('pdf'); if (m) { const ins = $$('input', pdf.closest('.lr')); ins[1].value = m.url; if (!ins[0].value) ins[0].value = m.name.replace(/\.pdf$/i, ''); dirtyOn(); } }
    });
    const dirtyOn = () => { dirty = 'Your settings have unsaved changes.'; const s = $('#sstate'); if (s) s.textContent = 'Unsaved changes'; };
    if (sf) sf.addEventListener('input', dirtyOn);
    if (tab === 'footer') counter(f.blurb, 200);
    if (tab === 'banner') {
      counter(f.btext, 140);
      const upd = () => { $('#bprev').innerHTML = `<span>${e(f.btext.value) || '<span class="muted">Your announcement</span>'}</span>${f.blabel.value ? `<a>${e(f.blabel.value)} →</a>` : ''}`; };
      sf.addEventListener('input', upd); upd();
    }
    if (sf) sf.addEventListener('submit', (ev) => {
      ev.preventDefault();
      if (tab === 'security') return;
      const values = {}; const payload = { values };
      if (tab === 'contact') Object.assign(values, { name: f.name.value, email: f.email.value, phone: f.phone.value, book: f.book.value, address: f.address.value.split('\n').map((s) => s.trim()).filter(Boolean), hours: readRows('hours'), social: readRows('social') });
      if (tab === 'footer') Object.assign(values, { blurb: f.blurb.value, legal: f.legal.value });
      if (tab === 'documents') values.docs = readRows('docs');
      if (tab === 'banner') values.banner = { on: f.on.checked, text: f.btext.value, label: f.blabel.value, href: f.bhref.value };
      if (tab === 'integrations') { values.analytics = f.analytics.value; payload.webhook = f.webhook.value; }
      busy($('button[type=submit]', sf), async () => { await api('settings', { method: 'PUT', body: payload }); dirty = null; $('#sstate').textContent = ''; toast('Saved. The website shows the change now.'); });
    });
    if (tab === 'security') {
      const p = $('#pass');
      p.addEventListener('submit', (ev) => {
        ev.preventDefault();
        const pe = p.elements;
        if (pe.next.value.length < 10) return toast('Use at least 10 characters for the new passcode.', true);
        if (pe.next.value !== pe.again.value) return toast('The new passcodes do not match.', true);
        busy($('button', p), async () => { await api('passcode', { method: 'POST', body: { current: pe.current.value, next: pe.next.value } }); p.reset(); toast('Passcode changed. Other devices are signed out.'); });
      });
      $('#everywhere').onclick = async (ev) => {
        ev.preventDefault();
        if (!(await confirmBox('Sign out on every device?', 'Every session ends, including this one. You will need the passcode to sign in again.', { ok: 'Sign out everywhere', danger: true }))) return;
        busy(ev.target, async () => { await api('sessions', { method: 'DELETE' }); showLogin('Signed out on every device.'); });
      };
    }
  }

  /* ---------------- redirects ---------------- */
  async function redirects(view) {
    header('Redirects');
    const { redirects: list } = await api('redirects');
    view.innerHTML = `<section class="card" style="margin-bottom:20px"><form class="card__b" id="rf"><p class="muted" style="margin-bottom:14px">Send visitors from an old or short address to a page. Useful after renaming a page, and for links printed on cards and flyers.</p>
      <div class="row" style="align-items:flex-end"><label class="field grow" style="margin:0"><span>Old address</span><input name="source" placeholder="/old-page" required></label><label class="field grow" style="margin:0"><span>Goes to</span><input name="target" placeholder="/new-page or https://…" required></label>
      <label class="field" style="margin:0"><span>Type</span><select name="code"><option value="301">Permanent</option><option value="302">Temporary</option></select></label><button class="btn btn--primary" type="submit">${ICON.plus} Add</button></div></form></section>
      <div class="toolbar"><label class="search">${ICON.search}<input class="input" type="search" placeholder="Search redirects" aria-label="Search redirects"></label><span class="muted">${list.length} redirects</span></div>
      <section class="card"><div class="scroll"><table class="table"><thead><tr><th>Old address</th><th>Goes to</th><th class="num">Visits</th><th></th></tr></thead><tbody>${list.map((r) => `<tr data-q="${e((r.source + ' ' + r.target).toLowerCase())}"><td class="mono" style="word-break:break-all">${e(r.source)}</td><td class="mono" style="word-break:break-all">${e(r.target)}${r.code === 302 ? ' <span class="pill pill--plain">Temporary</span>' : ''}</td><td class="num">${r.hits || 0}</td><td class="acts"><button class="btn btn--sm btn--ghost btn--danger btn--icon" data-del="${e(r.source)}" title="Remove">${ICON.trash}</button></td></tr>`).join('')}</tbody></table></div>${list.length ? '' : '<div class="empty"><b>No redirects</b></div>'}</section>`;
    const rf = $('#rf'), f = rf.elements;
    rf.onsubmit = (ev) => { ev.preventDefault(); busy($('button', rf), async () => { await api('redirects', { method: 'POST', body: { source: f.source.value, target: f.target.value, code: Number(f.code.value) } }); toast('Redirect added.'); route(); }); };
    $('.search input', view).oninput = (ev) => { const q = ev.target.value.trim().toLowerCase(); $$('tbody tr', view).forEach((tr) => (tr.hidden = !!q && !tr.dataset.q.includes(q))); };
    view.querySelector('tbody').onclick = async (ev) => {
      const b = ev.target.closest('[data-del]'); if (!b) return;
      if (!(await confirmBox('Remove this redirect?', `Visitors to <span class="mono">${e(b.dataset.del)}</span> will see “page not found”.`, { ok: 'Remove', danger: true }))) return;
      busy(b, async () => { await api('redirects?source=' + encodeURIComponent(b.dataset.del), { method: 'DELETE' }); b.closest('tr').remove(); toast('Redirect removed.'); });
    };
  }

  /* ---------------- activity ---------------- */
  async function activity(view) {
    header('Activity');
    const { activity: list } = await api('activity');
    const kinds = [...new Set(list.map((a) => a.action))];
    view.innerHTML = `<div class="toolbar"><select class="input" style="width:auto;min-height:36px;padding:4px 10px" aria-label="Type"><option value="">Everything</option>${kinds.map((k) => `<option>${e(k)}</option>`).join('')}</select><span class="muted">The latest 300 changes, sign-ins and messages.</span></div>
      <section class="card"><ul class="feed" id="feed"></ul></section>`;
    const draw = (k) => { $('#feed').innerHTML = list.filter((a) => !k || a.action === k).map((a) => `<li><span class="tag">${e(a.action)}</span><span>${e(a.detail)}</span><time title="${e(fullTime(a.at))}">${ago(a.at)}</time></li>`).join('') || '<li class="muted">Nothing yet.</li>'; };
    $('select', view).onchange = (ev) => draw(ev.target.value);
    draw('');
  }

  const VIEWS = { '': dashboard, pages, blog, inbox, media, settings, redirects, activity };

  /* ---------------- start ---------------- */
  fetch('/api/session').then((r) => r.json()).then((s) => {
    if (s.signedIn) { signedIn = true; shell(); route(); } else showLogin();
  }).catch(() => showLogin('Could not reach the server. Reload to try again.'));
})();
