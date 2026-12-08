// Username and password sign-in for the admin panel.
// - The username is always "Sean" (any capitalisation). The password is a PBKDF2 hash in settings (passcode_hash);
//   before one is set, the ADMIN_PASSCODE secret is the password.
// - A password set for someone else (must_change) works once: after signing in, the panel asks for a new one
//   and the API refuses everything else until it is chosen.
// - "Forgot password?" emails a single-use reset link (1 hour) to the recovery email, sent with Cloudflare Email Sending
//   (binding EMAIL). Only a SHA-256 hash of the link's token is stored.
// - A session is a signed, HttpOnly cookie (HMAC with the SESSION_SECRET secret) that lasts 12 hours.
//   Changing or resetting the password, or "sign out everywhere", bumps a version number and ends every session.
// - Failed sign-ins and reset requests are limited per connection and in total.
import { getSettings, setSetting, log } from './db.mjs';

export const USERNAME = 'Sean';
export const DEFAULT_RECOVERY_EMAIL = 'sean.polley@polleywealth.com';
const COOKIE = '__Host-pwm_admin';
const SESSION_HOURS = 12;
const RESET_MINUTES = 60;
const enc = new TextEncoder();
const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const fromB64u = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const now = () => Math.floor(Date.now() / 1000);
const pause = () => new Promise((r) => setTimeout(r, 400));

export const clientIp = (req) => req.headers.get('cf-connecting-ip') || 'local';
export const recoveryEmail = (settings) => settings.recovery_email || DEFAULT_RECOVERY_EMAIL;
const isUsername = (u) => String(u || '').trim().toLowerCase() === USERNAME.toLowerCase();

async function hmac(secret, data) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return crypto.subtle.sign('HMAC', key, enc.encode(data));
}
const sha256 = async (s) => b64u(await crypto.subtle.digest('SHA-256', enc.encode(s)));

/* Compare two strings without leaking where they differ. */
async function sameString(a, b) {
  const k = crypto.getRandomValues(new Uint8Array(32));
  const [x, y] = await Promise.all([hmac(b64u(k), String(a)), hmac(b64u(k), String(b))]);
  const ux = new Uint8Array(x), uy = new Uint8Array(y);
  let diff = 0;
  for (let i = 0; i < ux.length; i++) diff |= ux[i] ^ uy[i];
  return diff === 0;
}

async function pbkdf2(pass, salt, iterations = 100000) {
  const key = await crypto.subtle.importKey('raw', enc.encode(pass), 'PBKDF2', false, ['deriveBits']);
  return crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations }, key, 256);
}

export async function hashPassword(pass) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  return `pbkdf2$100000$${b64u(salt)}$${b64u(await pbkdf2(pass, salt))}`;
}

async function checkPassword(env, settings, input) {
  const stored = settings.passcode_hash;
  if (stored) {
    const [, iter, salt, hash] = String(stored).split('$');
    return sameString(b64u(await pbkdf2(input, fromB64u(salt), Number(iter))), hash);
  }
  if (!env.ADMIN_PASSCODE) return false;
  return sameString(input, env.ADMIN_PASSCODE);
}

function passwordProblem(next) {
  if (next.length < 10) return 'Use at least 10 characters for the new password.';
  if (next.length > 200) return 'That password is too long.';
  if (isUsername(next)) return 'The password cannot be the username.';
  return '';
}

/* Rate limiting, backed by the attempts table. */
export async function tooMany(env, kind, ip, max, windowSec) {
  const r = await env.DB.prepare('SELECT COUNT(*) AS n FROM attempts WHERE kind = ?1 AND ip = ?2 AND at > ?3 AND ok = 0').bind(kind, ip, now() - windowSec).first();
  return (r && r.n) >= max;
}
async function tooManyOverall(env, kind, max, windowSec) {
  const r = await env.DB.prepare('SELECT COUNT(*) AS n FROM attempts WHERE kind = ?1 AND at > ?2 AND ok = 0').bind(kind, now() - windowSec).first();
  return (r && r.n) >= max;
}
export async function recordAttempt(env, kind, ip, ok) {
  await env.DB.batch([
    env.DB.prepare('INSERT INTO attempts (kind, ip, at, ok) VALUES (?1, ?2, ?3, ?4)').bind(kind, ip, now(), ok ? 1 : 0),
    env.DB.prepare('DELETE FROM attempts WHERE at < ?1').bind(now() - 7 * 86400),
  ]);
}

async function sign(env, version, exp) {
  return `${exp}.${version}.${b64u(await hmac(env.SESSION_SECRET, `${exp}.${version}`))}`;
}

function cookie(value, maxAge) {
  return `${COOKIE}=${value}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${maxAge}`;
}
async function sessionCookie(env, version) {
  const exp = now() + SESSION_HOURS * 3600;
  return cookie(await sign(env, version, exp), SESSION_HOURS * 3600);
}

/* Returns true when the request carries a valid session. */
export async function hasSession(request, env, settings) {
  if (!env.SESSION_SECRET) return false;
  const m = (request.headers.get('cookie') || '').match(new RegExp(`${COOKIE}=([^;]+)`));
  if (!m) return false;
  const [exp, version] = m[1].split('.');
  if (!(Number(exp) > now())) return false;
  if (String(version) !== String(settings.passcode_version || 1)) return false;
  return sameString(m[1], await sign(env, version, exp));
}

const readJson = async (request) => { try { return (await request.json()) || {}; } catch { return {}; } };

export async function login(request, env) {
  const ip = clientIp(request);
  if (!env.SESSION_SECRET) return { status: 503, body: { error: 'Sign-in is not configured.' } };
  if (await tooMany(env, 'login', ip, 5, 900)) return { status: 429, body: { error: 'Too many attempts. Try again in 15 minutes, or reset your password.' } };
  if (await tooManyOverall(env, 'login', 30, 3600)) return { status: 429, body: { error: 'Sign-in is paused for an hour after many failed attempts.' } };
  const b = await readJson(request);
  const pass = String(b.password ?? '');
  const settings = await getSettings(env);
  if (!settings.passcode_hash && !env.ADMIN_PASSCODE) return { status: 503, body: { error: 'Sign-in is not configured.' } };
  const passOk = pass.length > 0 && pass.length <= 200 && (await checkPassword(env, settings, pass));
  const ok = isUsername(b.username) && passOk;
  await recordAttempt(env, 'login', ip, ok);
  if (!ok) {
    await pause();
    return { status: 401, body: { error: 'That username or password is not correct.' } };
  }
  await log(env, 'sign-in', `Signed in from ${ip}`);
  return { status: 200, body: { ok: true, mustChange: !!settings.must_change }, cookie: await sessionCookie(env, settings.passcode_version || 1) };
}

export const logoutCookie = () => cookie('', 0);

/* Change the password while signed in. The current password is needed unless a new one is required (must_change). */
export async function changePassword(env, settings, current, next) {
  if (!settings.must_change && !(await checkPassword(env, settings, String(current || '')))) return { status: 400, body: { error: 'The current password is not correct.' } };
  next = String(next || '');
  const problem = passwordProblem(next);
  if (problem) return { status: 400, body: { error: problem } };
  if (settings.must_change && (await checkPassword(env, settings, next))) return { status: 400, body: { error: 'Choose a password different from the one you were given.' } };
  const version = await storePassword(env, settings, next);
  await log(env, 'security', 'Password changed; all other sessions signed out');
  return { status: 200, body: { ok: true }, cookie: await sessionCookie(env, version) };
}

async function storePassword(env, settings, next) {
  const version = Number(settings.passcode_version || 1) + 1;
  await setSetting(env, 'passcode_hash', await hashPassword(next));
  await setSetting(env, 'passcode_version', version);
  await setSetting(env, 'must_change', false);
  await setSetting(env, 'reset_token', null);
  return version;
}

export async function signOutEverywhere(env, settings) {
  const version = Number(settings.passcode_version || 1) + 1;
  await setSetting(env, 'passcode_version', version);
  await log(env, 'security', 'Signed out on every device');
  return { status: 200, body: { ok: true }, cookie: logoutCookie() };
}

const maskEmail = (e) => e.replace(/^(.)(.*)(@.*)$/, (_, a, b, c) => a + '•'.repeat(Math.min(6, Math.max(2, b.length))) + c);

/* "Forgot password?": email a single-use reset link to the recovery email. */
export async function forgotPassword(request, env) {
  const ip = clientIp(request);
  if (await tooMany(env, 'forgot', ip, 3, 3600) || await tooManyOverall(env, 'forgot', 10, 3600)) {
    return { status: 429, body: { error: 'Too many reset requests. Try again in an hour.' } };
  }
  const b = await readJson(request);
  await recordAttempt(env, 'forgot', ip, false); // every request counts towards the limit
  if (!isUsername(b.username)) { await pause(); return { status: 400, body: { error: 'That username is not correct.' } }; }
  if (!env.EMAIL) return { status: 503, body: { error: 'Email is not set up for this site, so a reset link cannot be sent.' } };
  const settings = await getSettings(env);
  const to = recoveryEmail(settings);
  const token = b64u(crypto.getRandomValues(new Uint8Array(32)));
  const u = new URL(request.url);
  const link = `${env.DEV_ORIGINS ? u.origin : 'https://' + u.host}/#reset=${token}`;
  await setSetting(env, 'reset_token', { hash: await sha256(token), exp: now() + RESET_MINUTES * 60 });
  try {
    await env.EMAIL.send({
      from: { name: 'Polley Wealth website', email: env.EMAIL_FROM || 'no-reply@mail.polleywealth.com' },
      to,
      subject: 'Reset your website admin password',
      text: resetText(link),
      html: resetHtml(link),
    });
  } catch (e) {
    await setSetting(env, 'reset_token', null);
    console.error('reset email failed', e && e.message);
    return { status: 502, body: { error: 'The reset email could not be sent. Try again in a few minutes.' } };
  }
  await log(env, 'security', `Password reset link emailed to ${to} (requested from ${ip})`);
  return { status: 200, body: { ok: true, sentTo: maskEmail(to) } };
}

/* Set a new password with the token from a reset link; signs in. */
export async function resetPassword(request, env) {
  const ip = clientIp(request);
  if (await tooMany(env, 'reset', ip, 10, 3600)) return { status: 429, body: { error: 'Too many attempts. Try again in an hour.' } };
  const b = await readJson(request);
  const settings = await getSettings(env);
  const saved = settings.reset_token;
  const token = String(b.token || '');
  const valid = saved && saved.hash && token.length > 20 && token.length < 100 && saved.exp > now() && (await sameString(await sha256(token), saved.hash));
  if (!valid) {
    await recordAttempt(env, 'reset', ip, false);
    await pause();
    return { status: 400, body: { error: 'This reset link has expired or was already used. Request a new one.', expired: true } };
  }
  const next = String(b.password || '');
  const problem = passwordProblem(next);
  if (problem) return { status: 400, body: { error: problem } };
  const version = await storePassword(env, settings, next);
  await recordAttempt(env, 'reset', ip, true);
  await log(env, 'security', `Password reset from ${ip} with an emailed link; all other sessions signed out`);
  return { status: 200, body: { ok: true }, cookie: await sessionCookie(env, version) };
}

function resetText(link) {
  return `Hello Sean,

Someone (hopefully you) asked to reset the password for the Polley Wealth website admin panel.

Choose a new password here:
${link}

The link works once and expires in ${RESET_MINUTES} minutes. Your username stays "${USERNAME}".

If you did not ask for this, ignore this email: your password has not changed.`;
}

function resetHtml(link) {
  const a = link.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
  return `<!doctype html><html><body style="margin:0;background:#f9f8f5;font-family:Georgia,'Times New Roman',serif;color:#171717">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f9f8f5;padding:32px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border-radius:10px;overflow:hidden">
<tr><td style="background:#111111;padding:22px 32px;color:#ffffff;font-size:20px;letter-spacing:.02em">Polley Wealth Management</td></tr>
<tr><td style="padding:32px;font-family:-apple-system,Segoe UI,Helvetica,Arial,sans-serif;font-size:16px;line-height:1.55">
<p style="margin:0 0 16px">Hello Sean,</p>
<p style="margin:0 0 24px">Someone (hopefully you) asked to reset the password for the website admin panel.</p>
<p style="margin:0 0 28px"><a href="${a}" style="display:inline-block;background:#8a7243;color:#ffffff;text-decoration:none;padding:13px 26px;border-radius:6px;font-weight:600">Choose a new password</a></p>
<p style="margin:0 0 12px;color:#6b6b6b;font-size:14px">The link works once and expires in ${RESET_MINUTES} minutes. Your username stays “${USERNAME}”.</p>
<p style="margin:0;color:#6b6b6b;font-size:14px">If you did not ask for this, ignore this email: your password has not changed.</p>
</td></tr></table></td></tr></table></body></html>`;
}
