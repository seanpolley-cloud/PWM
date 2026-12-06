// POST /api/forms: messages from the website's forms go to the admin inbox (and to a webhook, if one is set).
import { getSettings, log } from './db.mjs';
import { clientIp, tooMany, recordAttempt } from './auth.mjs';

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
    const hook = settings.webhook;
    if (hook && /^https:\/\//.test(hook)) {
      await fetch(hook, {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ id: res.meta.last_row_id, form, page, name, email, fields: Object.fromEntries(fields), received: new Date().toISOString(), inbox: 'https://admin.polleywealth.com/#/inbox' }),
      }).catch((e) => console.error('webhook failed', e));
    }
  })());

  return json({ ok: true });
}
