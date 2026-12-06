/* Click-to-edit for the admin panel's page preview. Runs inside the preview frame. */
(() => {
  'use strict';
  const dataEl = document.getElementById('pwm-edit-data');
  if (!dataEl) return;
  const data = JSON.parse(dataEl.textContent);
  const originals = data.originals;
  const globals = new Set(data.globals);
  const tell = (msg) => { if (parent !== window) parent.postMessage({ pwm: msg.type, ...msg }, location.origin); };
  const escapeHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  document.documentElement.classList.add('pwm-edit');
  document.querySelectorAll('[data-ek]').forEach((el) => {
    el.setAttribute('data-pwm-hint', globals.has(Number(el.dataset.ek)) ? 'Edit · every page' : 'Edit');
  });
  const hint = document.createElement('div');
  hint.className = 'pwm-hint';
  hint.hidden = true;
  document.body.append(hint);
  document.addEventListener('mouseover', (ev) => {
    const el = ev.target.closest('[data-ek]');
    if (!el || el === active) { hint.hidden = true; return; }
    const r = el.getBoundingClientRect();
    hint.textContent = el.getAttribute('data-pwm-hint');
    hint.style.top = Math.max(0, r.top + scrollY - 22) + 'px';
    hint.style.left = r.left + scrollX + 'px';
    hint.hidden = false;
  });
  // The page stays still while editing: no form posts, no navigation away from the frame.
  document.addEventListener('submit', (ev) => ev.preventDefault(), true);

  let active = null, before = '', bar = null, saving = false;

  const toolbar = (el) => {
    bar = document.createElement('div');
    bar.className = 'pwm-bar';
    bar.setAttribute('data-noedit', '');
    bar.innerHTML = `<button data-a="bold" title="Bold (⌘B)"><b>B</b></button><button data-a="italic" title="Italic (⌘I)"><i>I</i></button><button data-a="link" title="Link">Link</button>
      <span class="pwm-sep"></span>${globals.has(Number(el.dataset.ek)) ? '<span class="pwm-note">Changes on every page</span>' : ''}
      <button data-a="cancel" class="pwm-ghost" title="Cancel (Esc)">Cancel</button><button data-a="save" class="pwm-save" title="Save (Enter)">Save</button>`;
    document.body.append(bar);
    place();
    bar.addEventListener('mousedown', (ev) => ev.preventDefault());
    bar.addEventListener('click', (ev) => {
      const b = ev.target.closest('button'); if (!b) return;
      ev.preventDefault(); ev.stopPropagation();
      const a = b.dataset.a;
      if (a === 'save') finish(true);
      else if (a === 'cancel') finish(false);
      else if (a === 'link') {
        const cur = getSelection().anchorNode && getSelection().anchorNode.parentElement && getSelection().anchorNode.parentElement.closest('a');
        const href = prompt('Link address (https://…, /page, mailto:…). Leave empty to remove the link.', cur ? cur.getAttribute('href') : 'https://');
        if (href === null) return;
        active.focus();
        if (!href.trim() || href.trim() === 'https://') document.execCommand('unlink');
        else document.execCommand('createLink', false, href.trim());
      } else document.execCommand(a);
    });
  };
  function place() {
    if (!bar || !active) return;
    const r = active.getBoundingClientRect();
    const top = r.top + scrollY - bar.offsetHeight - 10;
    bar.style.top = Math.max(scrollY + 6, top < scrollY + 6 ? r.bottom + scrollY + 10 : top) + 'px';
    bar.style.left = Math.max(8, Math.min(r.left + scrollX, scrollX + innerWidth - bar.offsetWidth - 8)) + 'px';
  }
  addEventListener('scroll', place, { passive: true });
  addEventListener('resize', place);

  function start(el, x, y) {
    if (active === el) return;
    if (active) finish(true);
    active = el;
    hint.hidden = true;
    before = el.innerHTML;
    el.contentEditable = 'true';
    el.classList.add('pwm-editing');
    el.focus();
    const range = document.caretRangeFromPoint ? document.caretRangeFromPoint(x, y) : null;
    if (range && el.contains(range.startContainer)) { const s = getSelection(); s.removeAllRanges(); s.addRange(range); }
    toolbar(el);
  }

  async function finish(save) {
    if (!active || saving) return;
    const el = active, i = Number(el.dataset.ek);
    // Browsers leave a trailing <br> in edited text; drop it.
    const html = el.innerHTML.replace(/(<br\s*\/?>\s*)+$/i, '').trim();
    el.contentEditable = 'false';
    el.classList.remove('pwm-editing');
    if (bar) { bar.remove(); bar = null; }
    active = null;
    if (!save || html === before.trim()) { el.innerHTML = before; return; }
    if (!el.textContent.trim()) { el.innerHTML = before; flash(el, 'Text cannot be empty. Use Revert in the panel to undo a change.', true); return; }
    saving = true;
    el.classList.add('pwm-saving');
    try {
      const res = await fetch('/api/admin/overrides', {
        method: 'POST', headers: { 'content-type': 'application/json', 'x-pwm': '1' },
        body: JSON.stringify({ page: globals.has(i) ? '*' : data.page, original: originals[i], replacement: html }),
      });
      const out = await res.json().catch(() => ({}));
      if (res.status === 401) { el.innerHTML = before; tell({ type: 'signin' }); return; }
      if (!res.ok) throw new Error(out.error || 'Not saved.');
      // Every element with the same text shows the change, as it will on the live page.
      document.querySelectorAll('[data-ek]').forEach((other) => {
        const j = Number(other.dataset.ek);
        if (other !== el && originals[j] === originals[i] && globals.has(j) === globals.has(i)) { other.innerHTML = out.replacement; originals[j] = out.replacement; }
      });
      originals[i] = out.replacement;
      el.innerHTML = out.replacement;
      flash(el, 'Saved, live now');
      tell({ type: 'saved' });
    } catch (err) {
      el.innerHTML = before;
      flash(el, err.message, true);
    } finally {
      saving = false;
      el.classList.remove('pwm-saving');
    }
  }

  function flash(el, text, err) {
    const t = document.createElement('div');
    t.className = 'pwm-flash' + (err ? ' pwm-flash--err' : '');
    t.textContent = text;
    const r = el.getBoundingClientRect();
    t.style.top = r.top + scrollY - 34 + 'px';
    t.style.left = r.left + scrollX + 'px';
    document.body.append(t);
    setTimeout(() => t.remove(), err ? 4000 : 1800);
  }

  document.addEventListener('click', (ev) => {
    if (bar && bar.contains(ev.target)) return;
    if (active && active.contains(ev.target)) { if (ev.target.closest('a')) ev.preventDefault(); return; }
    const el = ev.target.closest('[data-ek]');
    if (el) { ev.preventDefault(); ev.stopPropagation(); start(el, ev.clientX, ev.clientY); return; }
    if (active) finish(true);
    const a = ev.target.closest('a[href]');
    if (a) {
      ev.preventDefault();
      const u = new URL(a.getAttribute('href'), location.href);
      if (u.origin === location.origin && !u.hash) tell({ type: 'nav', path: u.pathname.replace(/^\/preview/, '') || '/' });
      else if (u.hash && u.pathname === location.pathname) document.querySelector(u.hash)?.scrollIntoView({ behavior: 'smooth' });
    }
  }, true);

  document.addEventListener('keydown', (ev) => {
    if (!active) return;
    if ((ev.metaKey || ev.ctrlKey) && ev.key.toLowerCase() === 'a') { ev.preventDefault(); const r = document.createRange(); r.selectNodeContents(active); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }
    else if (ev.key === 'Escape') { ev.preventDefault(); finish(false); }
    else if (ev.key === 'Enter' && !ev.shiftKey) { ev.preventDefault(); finish(true); }
    else if (ev.key === 'Enter' && ev.shiftKey) { ev.preventDefault(); document.execCommand('insertLineBreak'); }
  }, true);

  document.addEventListener('paste', (ev) => {
    if (!active) return;
    ev.preventDefault();
    const text = (ev.clipboardData.getData('text/plain') || '').replace(/\s*\n\s*/g, ' ');
    document.execCommand('insertHTML', false, escapeHtml(text));
  }, true);
})();
