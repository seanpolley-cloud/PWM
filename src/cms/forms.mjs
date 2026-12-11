// POST /api/forms: messages from the website's forms go to the admin inbox, are emailed to the alert address
// (Cloudflare Email Sending, binding EMAIL) and go to a webhook, if one is set.
import { getSettings, log } from './db.mjs';
import { clientIp, tooMany, recordAttempt } from './auth.mjs';

/* Where new-message alerts go: the address saved in Site settings, or Sean's. An empty setting turns them off. */
export const DEFAULT_ALERT_EMAIL = 'sean.polley@polleywealth.com';
export const alertEmail = (settings) => (settings.notify_email === undefined || settings.notify_email === null ? DEFAULT_ALERT_EMAIL : String(settings.notify_email));

const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

export async function handleForm(request, env, ctx) {
  if (request.method !== 'POST') return json({ error: 'Method not allowed' }, 405);
  const origin = request.headers.get('origin');
  const devOk = env.DEV_ORIGINS && String(env.DEV_ORIGINS).split(',').includes(origin);
  if (origin && !devOk && new URL(origin).host !== new URL(request.url).host) return json({ error: 'Forbidden' }, 403);
  const raw = await request.text();
  if (raw.length > 20000) return json({ error: 'That message is too long.' }, 413);
  let body;
  try { body = JSON.parse(raw); } catch { return json({ error: 'Bad request' }, 400); }

  // Bots fill the hidden field or post instantly. Accept quietly so they learn nothing, and store nothing.
  if (body.hp || !(Number(body.t) >= 2500)) return json({ ok: true });

  const ip = clientIp(request);
  if (await tooMany(env, 'form', ip, 5, 600)) return json({ error: 'Too many messages from this connection. Please call the office instead.' }, 429);

  const fields = [];
  for (const [k, v] of Object.entries(body.fields || {}).slice(0, 20)) {
    const key = String(k).slice(0, 80).trim(), val = String(v ?? '').slice(0, 5000).trim();
    if (key && val) fields.push([key, val]);
  }
  if (!fields.length) return json({ error: 'Please complete the form.' }, 400);
  const pick = (re) => (fields.find(([k]) => re.test(k)) || [])[1] || null;
  const name = pick(/^(their )?name$|^name/i) || pick(/name/i);
  const email = pick(/^(their )?email/i) || pick(/email/i);
  const form = String(body.form || 'Website enquiry').slice(0, 80);
  const page = String(body.page || '').slice(0, 200);

  const res = await env.DB.prepare('INSERT INTO submissions (form, page, name, email, data, ip) VALUES (?1, ?2, ?3, ?4, ?5, ?6)')
    .bind(form, page, name, email, JSON.stringify(fields), ip).run();
  await recordAttempt(env, 'form', ip, false);

  ctx.waitUntil((async () => {
    await log(env, 'message', `${form} from ${name || email || 'a visitor'}`);
    const settings = await getSettings(env);
    const id = res.meta.last_row_id;
    const to = alertEmail(settings);
    if (to && env.EMAIL) {
      try { await env.EMAIL.send(alertMessage(env, { id, to, form, page, name, email, fields })); }
      catch (e) { console.error('alert email failed', e && e.message); await log(env, 'message', `The email alert for message #${id} could not be sent: ${(e && e.message) || 'unknown error'}`); }
    }
    const hook = settings.webhook;
    if (hook && /^https:\/\//.test(hook)) {
      await fetch(hook, {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ id, form, page, name, email, fields: Object.fromEntries(fields), received: new Date().toISOString(), inbox: 'https://admin.polleywealth.com/#/inbox' }),
      }).catch((e) => console.error('webhook failed', e));
    }
  })());

  return json({ ok: true });
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const oneLine = (s) => String(s || '').replace(/<[^>]*>/g, '').replace(/[\r\n\t"<>]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80);

/* The alert email. Replying to it answers the visitor (Reply-To is their address). */
export function alertMessage(env, { id, to, form, page, name, email, fields }) {
  const who = oneLine(name) || oneLine(email) || 'a website visitor';
  const inbox = `https://admin.polleywealth.com/#/inbox/${id}`;
  const validEmail = email && /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(email) ? email.trim() : null;
  const pageUrl = page ? `https://polleywealth.com${page.startsWith('/') ? page : '/' + page}` : '';
  const text = `New message from ${who} on polleywealth.com (${form}).

${fields.map(([k, v]) => `${/[?:]$/.test(k) ? k : k + ':'}\n${v}`).join('\n\n')}
${pageUrl ? `\nSent from: ${pageUrl}` : ''}
${validEmail ? '\nReply to this email to answer them directly.' : ''}
Open it in the admin inbox: ${inbox}`;
  const rows = fields.map(([k, v]) => {
    let val = esc(v).replace(/\n/g, '<br>');
    if (/email/i.test(k) && validEmail && v.trim() === validEmail) val = `<a href="mailto:${esc(validEmail)}" style="color:#8a7243">${esc(validEmail)}</a>`;
    else if (/phone/i.test(k)) val = `<a href="tel:${esc(String(v).replace(/[^\d+]/g, ''))}" style="color:#8a7243">${esc(v)}</a>`;
    return `<tr><td style="padding:10px 16px 10px 0;color:#6b6b6b;font-size:13px;vertical-align:top;width:34%">${esc(k)}</td><td style="padding:10px 0;font-size:15px;vertical-align:top">${val}</td></tr>`;
  }).join('');
  const html = `<!doctype html><html><body style="margin:0;background:#f9f8f5;font-family:-apple-system,Segoe UI,Helvetica,Arial,sans-serif;color:#171717">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f9f8f5;padding:28px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:580px;background:#ffffff;border-radius:10px;overflow:hidden">
<tr><td style="background:#111111;padding:20px 28px;color:#ffffff;font:20px Georgia,'Times New Roman',serif">Polley Wealth Management</td></tr>
<tr><td style="padding:26px 28px 8px"><p style="margin:0 0 4px;color:#8a7243;font-size:12px;letter-spacing:.12em;text-transform:uppercase">${esc(form)}</p>
<h1 style="margin:0 0 4px;font:400 26px Georgia,'Times New Roman',serif">New message from ${esc(who)}</h1>
<p style="margin:0 0 14px;color:#6b6b6b;font-size:13px">${pageUrl ? `Sent from <a href="${esc(pageUrl)}" style="color:#6b6b6b">${esc(page)}</a>` : 'Sent from polleywealth.com'}</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #eeeae2">${rows}</table></td></tr>
<tr><td style="padding:18px 28px 28px">${validEmail ? `<p style="margin:0 0 16px;font-size:14px">Reply to this email to answer ${esc(oneLine(name) || 'them')} directly.</p>` : ''}
<a href="${inbox}" style="display:inline-block;background:#8a7243;color:#ffffff;text-decoration:none;padding:12px 22px;border-radius:6px;font-weight:600;font-size:14px">Open in the admin inbox</a></td></tr>
</table><p style="color:#9a9a9a;font-size:12px;margin:14px 0 0">Change where these alerts go in Site settings → Integrations.</p></td></tr></table></body></html>`;
  const msg = {
    from: { name: 'Polley Wealth website', email: env.EMAIL_FROM || 'no-reply@mail.polleywealth.com' },
    to,
    subject: `New website message from ${who}`,
    text,
    html,
  };
  if (validEmail) msg.replyTo = oneLine(name) ? { name: oneLine(name), email: validEmail } : validEmail;
  return msg;
}
