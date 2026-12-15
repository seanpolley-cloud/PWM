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
    if (res.status === 403 && data.mustChange && path !== 'password') { showChoose(); throw Object.assign(new Error(data.error), { quiet: true }); }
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
  /* Social network logos from Simple Icons (CC0), the same as src/social-icons.mjs. */
  const BRAND = {"linkedin":{"d":"M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z","color":"#0A66C2"},"facebook":{"d":"M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z","color":"#0866FF"},"x":{"d":"M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z","color":"#000000"},"instagram":{"d":"M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077","color":"#FF0069"},"google":{"d":"M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z","color":"#4285F4"}};
  const logo = (k, size = 16, color) => `<svg class="logo" viewBox="0 0 24 24" width="${size}" height="${size}" fill="${color || BRAND[k].color}" aria-hidden="true"><path d="${BRAND[k].d}"/></svg>`;
  const CHANNELS = ['linkedin', 'facebook', 'x', 'instagram', 'google'];
  const VIDEO_ACCEPT = 'video/mp4,video/quicktime,video/webm';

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
    video: I('<rect x="3" y="5" width="13" height="14" rx="2"/><path d="m16 10 5-3v10l-5-3z"/>'),
    lock: I('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>'),
  };

  /* ---------------- sign in ---------------- */
  let signedIn = false;
  const pwField = (name, label, auto, hint = '') => `<label class="field"><span>${label}</span><span class="pw"><input type="password" name="${name}" autocomplete="${auto}" required><button type="button" class="pw__t" tabindex="-1">Show</button></span>${hint ? `<small>${hint}</small>` : ''}</label>`;
  function authScreen(inner) {
    signedIn = false;
    dirty = null;
    app.innerHTML = `<div class="login">
      <div class="login__art"><img src="/img/logo-light.webp" alt="Polley Wealth Management"><blockquote>Everything on polleywealth.com, in one place.</blockquote><small>Website administration</small></div>
      <div class="login__form"><form novalidate>${inner}<p class="err" role="alert"></p></form></div></div>`;
    const f = $('form', app);
    f.addEventListener('click', (ev) => {
      const t = ev.target.closest('.pw__t'); if (!t) return;
      const i = t.previousElementSibling, show = i.type === 'password';
      i.type = show ? 'text' : 'password'; t.textContent = show ? 'Hide' : 'Show'; i.focus();
    });
    const first = $('input', f); if (first) first.focus();
    return f;
  }
  const post = async (path, body) => {
    let res;
    try { res = await fetch(path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }); } catch { return { ok: false, data: { error: 'No connection. Check the internet and try again.' } }; }
    return { ok: res.ok, data: await res.json().catch(() => ({})) };
  };
  const enter = () => { signedIn = true; shell(); route(); };

  function showLogin(message) {
    const f = authScreen(`<h1>Welcome back</h1><p>Sign in to manage the website.</p>
      <label class="field"><span>Username</span><input name="username" autocomplete="username" autocapitalize="none" spellcheck="false" required></label>
      ${pwField('password', 'Password', 'current-password')}
      <button class="btn btn--primary btn--block" type="submit">${ICON.lock} Sign in</button>
      <p class="login__alt"><button type="button" class="linkbtn" id="forgot">Forgot password?</button></p>`);
    const err = $('.err', f);
    err.textContent = message && message !== 'Signed out' ? message : '';
    $('#forgot', f).onclick = () => showForgot(f.username.value);
    f.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      const username = f.username.value.trim(), password = f.password.value;
      if (!username || !password) { err.textContent = 'Enter your username and password.'; return; }
      err.textContent = '';
      await busy($('button[type=submit]', f), async () => {
        const { ok, data } = await post('/api/login', { username, password });
        if (!ok) { err.textContent = data.error || 'Could not sign in.'; f.password.select(); return; }
        if (data.mustChange) showChoose(); else enter();
      });
    });
  }

  function showForgot(username = '') {
    const f = authScreen(`<h1>Reset your password</h1><p>Enter your username and we will email a link to choose a new password.</p>
      <label class="field"><span>Username</span><input name="username" autocomplete="username" autocapitalize="none" spellcheck="false" required></label>
      <button class="btn btn--primary btn--block" type="submit">${ICON.mail} Email me a reset link</button>
      <p class="login__alt"><button type="button" class="linkbtn" id="back">Back to sign in</button></p>`);
    const err = $('.err', f);
    f.username.value = username;
    $('#back', f).onclick = () => showLogin();
    f.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      if (!f.username.value.trim()) { err.textContent = 'Enter your username.'; return; }
      err.textContent = '';
      await busy($('button[type=submit]', f), async () => {
        const { ok, data } = await post('/api/forgot', { username: f.username.value.trim() });
        if (!ok) { err.textContent = data.error || 'Could not send the email.'; return; }
        const done = authScreen(`<h1>Check your email</h1><p>We sent a link to <b>${e(data.sentTo || 'your email')}</b>. Open it within an hour to choose a new password. If it is not there in a few minutes, check the junk folder.</p>
          <button class="btn btn--block" type="button" id="back">Back to sign in</button>`);
        $('#back', done).onclick = () => showLogin();
      });
    });
  }

  /* New password: from an emailed reset link (token), or required after signing in with a password someone else set. */
  function newPasswordForm({ title, intro, button, submit }) {
    const f = authScreen(`<h1>${title}</h1><p>${intro}</p>
      ${pwField('next', 'New password', 'new-password', 'At least 10 characters. A short phrase is easiest to remember.')}
      ${pwField('again', 'Repeat new password', 'new-password')}
      <button class="btn btn--primary btn--block" type="submit">${ICON.lock} ${button}</button>`);
    const err = $('.err', f);
    f.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      if (f.next.value.length < 10) { err.textContent = 'Use at least 10 characters.'; return; }
      if (f.next.value !== f.again.value) { err.textContent = 'The two passwords do not match.'; return; }
      err.textContent = '';
      await busy($('button[type=submit]', f), () => submit(f.next.value, err));
    });
    return f;
  }
  function showReset(token) {
    newPasswordForm({
      title: 'Choose a new password', intro: 'Your username stays <b>Sean</b>. Setting a new password signs out every other device.', button: 'Save and sign in',
      submit: async (password, err) => {
        const { ok, data } = await post('/api/reset', { token, password });
        if (ok) { toast('Password changed. You are signed in.'); return enter(); }
        err.textContent = data.error || 'Could not change the password.';
        if (data.expired) { const b = document.createElement('button'); b.type = 'button'; b.className = 'linkbtn'; b.textContent = 'Email me a new link'; b.onclick = () => showForgot('Sean'); err.after(b); }
      },
    });
  }
  function showChoose() {
    newPasswordForm({
      title: 'Choose your own password', intro: 'You signed in with a temporary password. Choose your own to continue; the temporary one stops working.', button: 'Save and continue',
      submit: async (next, err) => {
        try { await api('password', { method: 'POST', body: { next } }); } catch (x) { err.textContent = x.message; return; }
        toast('Password saved. Use it from now on.');
        enter();
      },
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
    const rt = location.hash.match(/^#reset=([\w-]+)/);
    if (rt) { dirty = null; history.replaceState(null, '', location.pathname); lastHash = ''; showReset(rt[1]); return; }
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
        <h3>Videos on this page</h3>
        <div id="pv" class="pv-list"></div>
        <div class="row" style="margin-top:10px"><button class="btn btn--sm" type="button" id="pv-add">${ICON.video} Add a video</button><span class="grow"></span><button class="btn btn--sm btn--primary" type="button" id="pv-save" hidden>Save videos</button></div>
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

    /* Videos placed between the page's sections. */
    let videos = (await api('page-videos?page=' + encodeURIComponent(path))).videos, labels = [], scrollToVideo = -1;
    const readSections = () => {
      try {
        labels = [...iframe.contentDocument.querySelectorAll('main > section:not([data-pwm-video])')].map((sec, i) => {
          const h = sec.querySelector('.eyebrow, h1, h2') || sec.querySelector('h3, blockquote, p');
          const t = h ? h.textContent.replace(/\s+/g, ' ').trim() : '';
          return `${i + 1}. ${t.length > 48 ? t.slice(0, 46) + '…' : t || 'Section'}`;
        });
      } catch { labels = []; }
    };
    const drawVideos = () => {
      const n = Math.max(labels.length, ...videos.map((v) => v.after + 1), 1);
      const opts = (sel) => Array.from({ length: n }, (_, i) => `<option value="${i}" ${i === sel ? 'selected' : ''}>${e(labels[i] || `Section ${i + 1}`)}</option>`).join('');
      $('#pv').innerHTML = videos.length ? videos.map((v, i) => `<div class="pv" data-i="${i}">
          <div class="pv__top">${v.poster ? `<img src="${e(v.poster)}" alt="">` : '<span class="pv__ph"></span>'}<span class="grow"><b>${e(v.heading || 'Video ' + (i + 1))}</b><small class="muted mono">${e(v.src.split('/').pop())}</small></span>
            <button class="btn btn--sm btn--ghost" type="button" data-show="${i}">Show</button><button class="btn btn--sm btn--ghost" type="button" data-remove="${i}">Remove</button></div>
          <label class="field"><span>Place it after</span><select class="input" name="after">${opts(v.after)}</select></label>
          <label class="field"><span>Heading (optional)</span><input class="input" name="heading" maxlength="120" value="${e(v.heading)}"></label>
          <label class="field"><span>Caption (optional)</span><textarea class="input" name="caption" maxlength="300" rows="2">${e(v.caption)}</textarea></label>
        </div>`).join('') : '<p class="muted" style="margin:0;font-size:13px">No videos yet. Upload videos in Media, or add one here and pick where it goes on the page.</p>';
      $('#pv-add').hidden = videos.length >= 6;
    };
    const showVideo = (i) => {
      try {
        const el = iframe.contentDocument.querySelectorAll('[data-pwm-video]')[i];
        if (el) el.scrollIntoView({ block: 'center' });
      } catch { /* the preview is still loading */ }
    };
    const saveVideos = async (msg) => {
      try {
        const r = await api('page-videos', { method: 'PUT', body: { path, videos } });
        videos = r.videos; $('#pv-save').hidden = true;
        toast(msg); iframe.contentWindow.location.reload();
      } catch (err) {
        // Show what is really saved, then report the problem.
        videos = (await api('page-videos?page=' + encodeURIComponent(path)).catch(() => ({ videos }))).videos; $('#pv-save').hidden = true;
        throw err;
      } finally { drawVideos(); }
    };
    iframe.addEventListener('load', () => {
      readSections(); drawVideos();
      if (scrollToVideo >= 0) { const i = scrollToVideo; scrollToVideo = -1; setTimeout(() => showVideo(i), 300); }
    });
    drawVideos();
    $('#pv').addEventListener('input', (ev) => {
      const box = ev.target.closest('.pv'); if (!box) return;
      const v = videos[+box.dataset.i], f = ev.target;
      if (f.name === 'after') v.after = +f.value; else if (f.name in v) v[f.name] = f.value;
      $('#pv-save').hidden = false;
    });
    $('#pv').addEventListener('click', async (ev) => {
      const show = ev.target.closest('[data-show]'), rm = ev.target.closest('[data-remove]');
      if (show) showVideo(+show.dataset.show);
      if (rm && (await confirmBox('Remove this video from the page?', 'The video stays in Media, so you can add it again later.', { ok: 'Remove' }))) {
        videos.splice(+rm.dataset.remove, 1);
        busy(rm, () => saveVideos('Video removed from the page.'));
      }
    });
    $('#pv-save').onclick = (ev) => busy(ev.target, async () => { scrollToVideo = 0; await saveVideos('Videos saved.'); });
    $('#pv-add').onclick = async (ev) => {
      const m = await mediaPicker('video');
      if (!m) return;
      videos.push({ src: m.url, heading: '', caption: '', after: 0 });
      scrollToVideo = videos.length - 1;
      busy(ev.target, () => saveVideos('Video added. Choose where it goes with “Place it after”.'));
    };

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
    const { post: loaded, topics, social } = slug ? await api('posts/' + encodeURIComponent(slug)) : { post: null, topics: (await api('posts')).topics, social: null };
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
            <button data-cmd="image" title="Image">${ICON.image}</button><button data-cmd="video" title="Video">${ICON.video}</button><button data-cmd="insertHorizontalRule" title="Divider">${ICON.hr}</button>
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
        ${post.status === 'published' && social ? shareCard(post, social) : ''}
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
      if (cmd === 'video') {
        const sel = saveSel();
        const m = await mediaPicker('video');
        if (!m) return;
        restoreSel(sel);
        exec('insertHTML', `<figure><video src="${e(m.url)}"${m.poster ? ` poster="${e(m.poster)}"` : ''}${m.w ? ` width="${m.w}" height="${m.h}"` : ''} controls preload="metadata" playsinline></video></figure><p><br></p>`);
        return;
      }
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
    if (post.status === 'published' && social) wireShare(post, social);
    if (isNew) title.focus();
  }

  /* Share a published article: send it to the social posting tool, or open each network's share window. */
  const articleUrl = (p) => 'https://polleywealth.com/blog/f/' + p.slug;
  function shareCard(p, social) {
    const text = `${p.title}\n\n${p.excerpt}\n\nRead more: ${articleUrl(p)}`;
    return `<section class="card"><div class="card__h"><h2>Share on social media</h2></div><div class="card__b">
      <label class="field"><span>Post</span><textarea id="social" rows="7" maxlength="3000" data-noedit>${e(text)}</textarea><small id="social-n"></small></label>
      ${social.configured
        ? `<div class="channels" title="Posts to the channels connected in your social posting tool">${CHANNELS.map((k) => logo(k, 18)).join('')}</div><button class="btn btn--gold" id="share-send" style="width:100%;justify-content:center">Send to social media</button><p class="muted" id="share-last" style="font-size:12.5px;margin-top:8px">${social.lastSent ? 'Last sent ' + ago(social.lastSent) + '.' : 'Not sent yet.'}${!p.image ? ' Instagram needs a cover image.' : /\.(jpe?g|png)$/i.test(p.image.src) ? '' : ' Instagram needs a JPG or PNG cover image.'}</p>`
        : `<p class="muted" style="font-size:13px;margin-bottom:10px">To post to every channel with one click, add a social posting webhook in <a href="#/settings/integrations">Site settings → Integrations</a>. Or share it yourself:</p>`}
      <div class="row" style="gap:6px;margin-top:12px;flex-wrap:wrap">
        <a class="btn btn--sm" id="sh-li" target="_blank" rel="noopener">${logo('linkedin')} LinkedIn</a><a class="btn btn--sm" id="sh-fb" target="_blank" rel="noopener">${logo('facebook')} Facebook</a><a class="btn btn--sm" id="sh-x" target="_blank" rel="noopener">${logo('x', 14)} X</a><button class="btn btn--sm" id="sh-gb" type="button">${logo('google')} Google Business</button><button class="btn btn--sm" id="sh-ig" type="button">${logo('instagram')} Instagram</button>
      </div></div></section>`;
  }
  /* Google Business Profile and Instagram have no share link: copy the text, download the cover as a JPG
     (both refuse WebP), then post it there. */
  async function copyText(t, done) { try { await navigator.clipboard.writeText(t); toast(done); } catch { prompt('Copy this:', t); } }
  async function coverJpg(p) {
    const img = new Image();
    img.src = p.image.src;
    await img.decode();
    const scale = Math.min(1, 2048 / img.naturalWidth);
    const c = document.createElement('canvas');
    c.width = Math.round(img.naturalWidth * scale); c.height = Math.round(img.naturalHeight * scale);
    const g = c.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
    g.drawImage(img, 0, 0, c.width, c.height);
    const blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.9));
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = p.slug + '.jpg';
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }
  function postGuide(p, text, kind) {
    const url = articleUrl(p);
    const google = kind === 'google';
    // Google shows the link as a "Learn more" button and Instagram captions cannot hold links, so the text leaves it out.
    let body = text.split('\n').filter((l) => !l.includes(url)).join('\n').replace(/\n{3,}/g, '\n\n').trim();
    if (google) body = body.slice(0, 1500);
    else body += '\n\nRead the full article at polleywealth.com (link in bio).';
    const step = (n, html) => `<li class="guide__s"><span class="guide__n">${n}</span><div>${html}</div></li>`;
    const d = dialog(`<div class="dlg__h"><h2>${google ? `${logo('google', 20)} Post to Google Business Profile` : `${logo('instagram', 20)} Post to Instagram`}</h2></div>
      <div class="dlg__b"><ol class="guide">
        ${step(1, `<b>Copy the post text</b><p class="muted">${google ? 'Up to 1,500 characters. The article link goes on the post’s button instead.' : 'Instagram captions cannot hold links, so it points readers to the link in your bio.'}</p><button class="btn btn--sm" data-a="text">${ICON.copy} Copy text</button>`)}
        ${step(2, p.image ? `<b>Download the photo</b><p class="muted">Saved as a JPG, which ${google ? 'Google' : 'Instagram'} accepts.</p><button class="btn btn--sm" data-a="photo">${ICON.download} Download photo</button>` : `<b>Add a photo</b><p class="muted">This article has no cover image. ${google ? 'Posts with a photo get more attention.' : 'Instagram needs one: add a cover image to the article first.'}</p>`)}
        ${google ? step(3, `<b>Copy the article link</b><p class="muted">For the post’s <b>Learn more</b> button.</p><button class="btn btn--sm" data-a="link">${ICON.link} Copy link</button>`) : ''}
        ${step(google ? 4 : 3, google
          ? `<b>Post it on Google</b><p class="muted">Open your profile, click <b>Add update</b>, paste the text, add the photo, choose the <b>Learn more</b> button and paste the link, then click <b>Post</b>.</p><a class="btn btn--sm btn--primary" href="https://business.google.com/locations" target="_blank" rel="noopener">${ICON.ext} Open Google Business Profile</a>`
          : `<b>Post it on Instagram</b><p class="muted">Click <b>Create</b>, add the photo, paste the caption and share.</p><a class="btn btn--sm btn--primary" href="https://www.instagram.com/" target="_blank" rel="noopener">${ICON.ext} Open Instagram</a>`)}
      </ol></div><div class="dlg__f"><button class="btn" value="close">Done</button></div>`);
    d.addEventListener('click', (ev) => {
      const b = ev.target.closest('button'); if (!b) return;
      if (b.value === 'close') return d.close();
      if (b.dataset.a === 'text') copyText(body, 'Post text copied.');
      if (b.dataset.a === 'link') copyText(url, 'Article link copied.');
      if (b.dataset.a === 'photo') busy(b, async () => { try { await coverJpg(p); toast('Photo downloaded.'); } catch { throw new Error('The photo could not be converted. Download it from the Media page instead.'); } });
    });
  }
  function wireShare(p, social) {
    const box = $('#social'), n = $('#social-n');
    const upd = () => {
      const t = box.value.trim(), u = articleUrl(p);
      // X counts every link as 23 characters.
      const xLen = t.replace(/https?:\/\/\S+/g, 'x'.repeat(23)).length;
      n.textContent = `${t.length} characters${xLen > 280 ? ` · too long for X (${xLen} of 280), X gets the title and link instead` : ''}`;
      const xText = xLen > 280 ? `${p.title} ${u}` : t;
      $('#sh-li').href = 'https://www.linkedin.com/feed/?shareActive=true&text=' + encodeURIComponent(t.includes(u) ? t : t + ' ' + u);
      $('#sh-fb').href = 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(u);
      $('#sh-x').href = 'https://x.com/intent/post?text=' + encodeURIComponent(xText.includes(u) ? xText : xText + ' ' + u);
    };
    box.addEventListener('input', (ev) => { ev.stopPropagation(); upd(); });
    upd();
    $('#sh-gb').onclick = () => postGuide(p, box.value.trim(), 'google');
    $('#sh-ig').onclick = () => postGuide(p, box.value.trim(), 'instagram');
    const send = $('#share-send');
    if (send) send.onclick = async () => {
      if (dirty) return toast('Update the article first, so the post links to the latest version.', true);
      if (!box.value.trim()) return toast('Write the post first.', true);
      const again = social.lastSent ? ' It was already sent ' + ago(social.lastSent) + ', so this posts it again.' : '';
      if (!(await confirmBox('Send to social media?', 'Your social posting tool will post this to the channels connected to it.' + again, { ok: 'Send now' }))) return;
      busy(send, async () => {
        const r = await api('posts/' + encodeURIComponent(p.slug) + '/share', { method: 'POST', body: { text: box.value.trim() } });
        social.lastSent = r.sentAt;
        $('#share-last').textContent = 'Sent just now.';
        toast('Sent to social media.');
      });
    };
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
      if (file.type.startsWith('video/') || /\.(mp4|mov|m4v|webm)$/i.test(file.name)) {
        try { const r = await uploadVideo(file); if (r) onDone && onDone(r); } catch (err) { fail(err); }
        continue;
      }
      const form = new FormData();
      form.append('file', file);
      if (file.type.startsWith('image/')) {
        try { const bmp = await createImageBitmap(file); form.append('w', bmp.width); form.append('h', bmp.height); bmp.close(); } catch { /* size unknown */ }
      }
      toast(`Uploading ${file.name}…`);
      try { const r = await api('media', { method: 'POST', form }); onDone && onDone(r); } catch (err) { fail(err); }
    }
  }
  const dur = (sec) => { sec = Math.round(sec || 0); return sec ? `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}` : ''; };
  const thumb = (m) => m.type === 'application/pdf' ? '<div class="mitem__img">PDF</div>'
    : m.video ? `<div class="mitem__img mitem__img--video" style="${m.poster ? `background-image:url('${e(m.poster)}')` : ''}"><span class="play" aria-hidden="true"></span>${m.dur ? `<i>${dur(m.dur)}</i>` : ''}</div>`
    : `<div class="mitem__img" style="background-image:url('${e(m.url)}')"></div>`;

  /* Videos go up in 8 MB pieces (Workers KV keeps at most 25 MB per file), with a still frame as the poster. */
  function videoInfo(file) {
    return new Promise((resolve) => {
      const v = document.createElement('video');
      const url = URL.createObjectURL(file);
      let done = false;
      const finish = (info) => { if (done) return; done = true; URL.revokeObjectURL(url); resolve(info); };
      setTimeout(() => finish({}), 15000);
      v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = url;
      v.onerror = () => finish({});
      v.onloadedmetadata = () => { v.currentTime = Math.min(1, (v.duration || 0) / 10); };
      v.onseeked = () => {
        const info = { w: v.videoWidth, h: v.videoHeight, duration: v.duration };
        try {
          const scale = Math.min(1, 1280 / (v.videoWidth || 1280));
          const c = document.createElement('canvas');
          c.width = Math.round((v.videoWidth || 1280) * scale); c.height = Math.round((v.videoHeight || 720) * scale);
          c.getContext('2d').drawImage(v, 0, 0, c.width, c.height);
          c.toBlob((b) => finish({ ...info, poster: b }), 'image/jpeg', 0.85);
        } catch { finish(info); }
      };
    });
  }
  function progressBox(name) {
    const el = document.createElement('div');
    el.className = 'upbar';
    el.innerHTML = `<b>Uploading ${e(name)}</b><span>Preparing…</span><div class="upbar__track"><div class="upbar__fill"></div></div><small>Keep this page open until it finishes.</small>`;
    document.body.append(el);
    return { set: (pct, text) => { $('.upbar__fill', el).style.width = pct + '%'; $('span', el).textContent = text; }, close: () => el.remove() };
  }
  async function uploadVideo(file) {
    const type = file.type || ({ mov: 'video/quicktime', webm: 'video/webm' }[file.name.split('.').pop().toLowerCase()] || 'video/mp4');
    const bar = progressBox(file.name);
    const leave = (ev) => { ev.preventDefault(); ev.returnValue = 'A video is still uploading.'; };
    window.addEventListener('beforeunload', leave);
    let id = null;
    try {
      const start = await api('media/video/start', { method: 'POST', body: { name: file.name, type, size: file.size } });
      id = start.id;
      const info = await videoInfo(file);
      for (let i = 0; i < start.chunks; i++) {
        const piece = file.slice(i * start.chunkSize, Math.min(file.size, (i + 1) * start.chunkSize));
        for (let attempt = 1; ; attempt++) {
          try { await api(`media/video/chunk/${id}/${i}`, { method: 'PUT', form: piece }); break; }
          catch (err) { if (attempt >= 3 || err.quiet) throw err; await new Promise((r) => setTimeout(r, 1500 * attempt)); }
        }
        const pct = Math.round(((i + 1) / start.chunks) * 96);
        bar.set(pct, `${size(Math.min(file.size, (i + 1) * start.chunkSize))} of ${size(file.size)}`);
      }
      let poster = false;
      if (info.poster) { try { await api(`media/video/poster/${id}`, { method: 'PUT', form: info.poster }); poster = true; } catch { /* plays without a poster */ } }
      const r = await api(`media/video/finish/${id}`, { method: 'POST', body: { name: file.name, type, size: file.size, w: info.w, h: info.h, duration: info.duration, poster } });
      bar.set(100, 'Done');
      toast(`${file.name} uploaded.`);
      return r;
    } catch (err) {
      if (id) api(`media/video/abort/${id}`, { method: 'POST' }).catch(() => {});
      throw err;
    } finally {
      window.removeEventListener('beforeunload', leave);
      setTimeout(bar.close, 600);
    }
  }

  async function media(view) {
    header('Media', `<label class="btn btn--primary">${ICON.plus} Upload<input type="file" hidden multiple accept="image/jpeg,image/png,image/webp,image/gif,image/avif,application/pdf,${VIDEO_ACCEPT}"></label>`);
    view.innerHTML = `<div class="drop" id="drop"><b>Drop images, PDFs or videos here to upload</b><br>Images and PDFs up to 20 MB each; MP4, MOV or WebM videos up to 300 MB each. Use them in articles, as cover images, or link to them as documents.</div><p class="muted" id="used" style="font-size:12.5px;margin:-8px 0 14px"></p><div class="mgrid" id="grid"></div>`;
    const load = async () => {
      const { media: list, used } = await api('media');
      $('#used').textContent = `${list.length} file${list.length === 1 ? '' : 's'} · ${size(used || 0)} stored`;
      $('#grid').innerHTML = list.length ? list.map((m) => `<div class="mitem">${thumb(m)}<div class="mitem__b"><b title="${e(m.name)}">${e(m.name || m.key)}</b><span>${m.video ? `Video${m.dur ? ' ' + dur(m.dur) : ''} · ` : m.w ? `${m.w} × ${m.h} · ` : ''}${size(m.size || 0)} · ${ago(m.at)}</span></div>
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
      if (d && (await confirmBox('Delete this file?', `“${e(d.dataset.name)}” will be deleted permanently. Pages and articles that use it will show a broken image, video or link. This cannot be undone.`, { ok: 'Delete permanently', danger: true }))) {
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
      const accept = kind === 'pdf' ? 'application/pdf' : kind === 'video' ? VIDEO_ACCEPT : 'image/jpeg,image/png,image/webp,image/gif,image/avif';
      const d = dialog(`<div class="dlg__h"><h2>${kind === 'pdf' ? 'Choose a document' : kind === 'video' ? 'Choose a video' : 'Choose an image'}</h2><label class="btn btn--sm btn--primary">${ICON.plus} Upload<input type="file" hidden accept="${accept}"></label></div>
        <div class="dlg__b"><div class="drop" style="padding:16px">Drop a file here to upload it</div><div class="mgrid" id="pick"><span class="spinner"></span></div></div>
        <div class="dlg__f"><button class="btn" value="cancel">Cancel</button></div>`, 'wide');
      const load = async () => {
        const { media: list } = await api('media');
        const items = list.filter((m) => (kind === 'pdf' ? m.type === 'application/pdf' : kind === 'video' ? m.video : m.type.startsWith('image/')));
        $('#pick', d).innerHTML = items.length ? items.map((m, i) => `<button class="mitem" data-i="${i}">${thumb(m)}<div class="mitem__b"><b>${e(m.name)}</b><span>${m.video ? `Video${m.dur ? ' ' + dur(m.dur) : ''} · ${size(m.size)}` : m.w ? `${m.w} × ${m.h}` : size(m.size)}</span></div></button>`).join('') : '<div class="empty" style="grid-column:1/-1">Upload a file to use it here.</div>';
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
    const { submissions, replyFrom } = await api('submissions');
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
    /* Sean uses Gmail on the web, where mailto: links do nothing; replies open a Gmail draft in his account. */
    const SUBJECT = 'Re: your message to Polley Wealth Management';
    const replyBody = (m) => {
      const first = String(m.name || '').trim().split(/\s+/)[0];
      const quoted = m.data.filter(([k]) => !/^(name|email|phone)/i.test(k)).map(([k, v]) => `> ${k}: ${String(v).replace(/\n/g, '\n> ')}`).join('\n');
      return `${first ? `Hi ${first},` : 'Hello,'}\n\n\n\n---\nYour message on polleywealth.com, ${fullTime(m.created_at)}:\n${quoted}`;
    };
    const gmailLink = (m) => 'https://mail.google.com/mail/?' + new URLSearchParams({ ...(replyFrom ? { authuser: replyFrom } : {}), view: 'cm', fs: '1', to: m.email, su: SUBJECT, body: replyBody(m) });
    const mailtoLink = (m) => `mailto:${encodeURIComponent(m.email)}?subject=${encodeURIComponent(SUBJECT)}&body=${encodeURIComponent(replyBody(m))}`;
    const drawRead = async () => {
      const m = submissions.find((x) => x.id === current);
      if (!m) { $('#read').innerHTML = `<div class="empty" style="padding-top:120px"><b>${submissions.length ? 'Select a message' : 'No messages yet'}</b>${submissions.length ? '' : 'When a visitor sends a form on the website, it appears here.'}</div>`; return; }
      $('#read').innerHTML = `<div class="row" style="margin-bottom:6px"><span class="pill pill--plain">${e(m.form)}</span><span class="grow"></span>
          <button class="btn btn--sm btn--ghost btn--icon" id="star" title="${m.starred ? 'Unstar' : 'Star'}">${m.starred ? ICON.starOn : ICON.star}</button>
          <button class="btn btn--sm" id="unread-btn">Mark unread</button>
          <button class="btn btn--sm btn--danger btn--icon" id="del" title="Delete">${ICON.trash}</button></div>
        <h2>${e(m.name || m.email || 'A visitor')}</h2><p class="muted">${fullTime(m.created_at)}${m.page ? ` · sent from <a href="${SITE_ORIGIN}${e(m.page)}" target="_blank" rel="noopener">${e(m.page)}</a>` : ''}</p>
        <dl>${m.data.map(([k, v]) => `<dt>${e(k)}</dt><dd>${/email/i.test(k) && m.email && v.trim() === m.email ? `<a href="${e(gmailLink(m))}" target="_blank" rel="noopener">${e(v)}</a>` : /phone/i.test(k) ? `<a href="tel:${e(v.replace(/[^\d+]/g, ''))}">${e(v)}</a>` : e(v)}</dd>`).join('')}</dl>
        ${m.email ? `<div class="row" style="gap:8px;flex-wrap:wrap"><a class="btn btn--primary" href="${e(gmailLink(m))}" target="_blank" rel="noopener">${ICON.mail} Reply in Gmail</a><a class="btn" href="${e(mailtoLink(m))}">Mail app</a><button class="btn" type="button" id="copy-email">${ICON.copy} Copy address</button></div>
          <p class="muted" style="font-size:12.5px;margin-top:10px">Opens a reply to ${e(m.email)} in Gmail${replyFrom ? `, signed in as ${e(replyFrom)}` : ''}.</p>` : ''}`;
      const ce = $('#copy-email');
      if (ce) ce.onclick = async () => { try { await navigator.clipboard.writeText(m.email); toast('Copied ' + m.email); } catch { toast(m.email); } };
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
  const TABS = [['contact', 'Contact & hours'], ['footer', 'Footer'], ['documents', 'Documents'], ['banner', 'Announcement bar'], ['integrations', 'Integrations'], ['security', 'Security']];
  async function settings(view, parts) {
    const tab = TABS.some((t) => t[0] === parts[0]) ? parts[0] : 'contact';
    header('Site settings');
    const { values: v, webhook, socialWebhook, notifyEmail, username, recoveryEmail, emailReady } = await api('settings');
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
        <label class="field"><span>Email new messages to</span><input name="notify" type="email" value="${e(notifyEmail)}" placeholder="name@polleywealth.com"><small>Every message sent from the website's forms is emailed here as soon as it arrives. Reply to that email to answer the visitor. Leave empty to turn alerts off.${emailReady ? '' : ' <b>Email sending is not set up on this server.</b>'}</small></label>
        <label class="field"><span>New message webhook</span><input name="webhook" value="${e(webhook)}" placeholder="https://hooks.zapier.com/…"><small>Optional. Each new form message is also sent here as JSON, for a Slack or CRM alert through Zapier, Make or Slack workflows.</small></label>
        <label class="field"><span class="row" style="gap:10px">Social posting webhook <span class="channels channels--sm">${CHANNELS.map((k) => logo(k, 14)).join('')}</span></span><input name="social" value="${e(socialWebhook)}" placeholder="https://hooks.zapier.com/…"><small>Where <b>Send to social media</b> in an article sends the post, as JSON (text, link, title, summary, cover image). Connect it in Zapier or Make to LinkedIn, Facebook, X, Instagram and Google Business Profile. Tools that watch a feed can use <span class="mono">https://polleywealth.com/feed.xml</span> instead.</small></label>`,
      security: `<h3 class="sec-h">Sign-in</h3><p class="muted" style="margin-bottom:18px">Your username is <b>${e(username)}</b>. It does not change.</p>
        <hr class="sec-hr">
        <form id="pass"><h3 class="sec-h">Change password</h3><p class="muted" style="margin-bottom:18px">Changing it signs out every other device.</p>
        <label class="field"><span>Current password</span><input type="password" name="current" autocomplete="current-password"></label>
        <div class="grid2"><label class="field"><span>New password</span><input type="password" name="next" autocomplete="new-password" minlength="10"><small>At least 10 characters. A short phrase is easiest to remember.</small></label>
        <label class="field"><span>Repeat new password</span><input type="password" name="again" autocomplete="new-password"></label></div>
        <button class="btn btn--primary" type="submit">Change password</button></form>
        <hr class="sec-hr">
        <form id="recovery"><h3 class="sec-h">Password reset email</h3><p class="muted" style="margin-bottom:18px">“Forgot password?” on the sign-in page sends a reset link here. ${emailReady ? '' : '<b>Email sending is not set up on this server, so reset links cannot be sent.</b>'}</p>
        <div class="row" style="gap:10px;align-items:flex-end"><label class="field" style="flex:1;margin:0"><span>Email address</span><input type="email" name="email" value="${e(recoveryEmail)}" autocomplete="email"></label><button class="btn" type="submit">Save email</button></div></form>
        <hr class="sec-hr">
        <h3 class="sec-h">Sign out everywhere</h3><p class="muted" style="margin-bottom:16px">Ends every session, including this one. Use it if a device was lost or someone else might know the password.</p>
        <button class="btn btn--danger" id="everywhere">Sign out on every device</button>
        <p class="muted" style="margin-top:28px;font-size:13px">Sessions last 12 hours. After 5 wrong passwords, sign-in from that connection pauses for 15 minutes. Reset links work once and expire after an hour.</p>`,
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
      if (tab === 'integrations') { values.analytics = f.analytics.value; payload.notifyEmail = f.notify.value.trim(); payload.webhook = f.webhook.value; payload.socialWebhook = f.social.value; }
      busy($('button[type=submit]', sf), async () => { await api('settings', { method: 'PUT', body: payload }); dirty = null; $('#sstate').textContent = ''; toast('Saved. The website shows the change now.'); });
    });
    if (tab === 'security') {
      const p = $('#pass');
      p.addEventListener('submit', (ev) => {
        ev.preventDefault();
        const pe = p.elements;
        if (pe.next.value.length < 10) return toast('Use at least 10 characters for the new password.', true);
        if (pe.next.value !== pe.again.value) return toast('The new passwords do not match.', true);
        busy($('button', p), async () => { await api('password', { method: 'POST', body: { current: pe.current.value, next: pe.next.value } }); p.reset(); toast('Password changed. Other devices are signed out.'); });
      });
      const rf = $('#recovery');
      rf.addEventListener('submit', (ev) => {
        ev.preventDefault();
        busy($('button', rf), async () => { const r = await api('recovery', { method: 'PUT', body: { email: rf.email.value } }); rf.email.value = r.email; toast('Saved. Reset links go to ' + r.email + '.'); });
      });
      $('#everywhere').onclick = async (ev) => {
        ev.preventDefault();
        if (!(await confirmBox('Sign out on every device?', 'Every session ends, including this one. You will need your password to sign in again.', { ok: 'Sign out everywhere', danger: true }))) return;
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
  const reset = location.hash.match(/^#reset=([\w-]+)/);
  if (reset) { history.replaceState(null, '', location.pathname); lastHash = ''; showReset(reset[1]); }
  else fetch('/api/session').then((r) => r.json()).then((s) => {
    if (s.signedIn && s.mustChange) showChoose();
    else if (s.signedIn) enter(); else showLogin();
  }).catch(() => showLogin('Could not reach the server. Reload to try again.'));
})();
