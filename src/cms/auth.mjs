// Passcode sign-in for the admin panel.
// - The first passcode is the ADMIN_PASSCODE secret. Once changed in the panel, a PBKDF2 hash in settings replaces it.
// - A session is a signed, HttpOnly cookie (HMAC with the SESSION_SECRET secret) that lasts 12 hours.
//   Changing the passcode, or "sign out everywhere", bumps a version number and ends every session.
// - Failed sign-ins are limited per connection and in total, so the passcode cannot be guessed by brute force.
import { getSettings, setSetting, log } from './db.mjs';

const COOKIE = '__Host-pwm_admin';
const SESSION_HOURS = 12;
const enc = new TextEncoder();
const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const fromB64u = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

export const clientIp = (req) => req.headers.get('cf-connecting-ip') || 'local';

async function hmac(secret, data) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return crypto.subtle.sign('HMAC', key, enc.encode(data));
}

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

export async function hashPasscode(pass) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  return `pbkdf2$100000$${b64u(salt)}$${b64u(await pbkdf2(pass, salt))}`;
}

async function checkPasscode(env, settings, input) {
  const stored = settings.passcode_hash;
  if (stored) {
    const [, iter, salt, hash] = String(stored).split('$');
    return sameString(b64u(await pbkdf2(input, fromB64u(salt), Number(iter))), hash);
  }
  if (!env.ADMIN_PASSCODE) return false;
  return sameString(input, env.ADMIN_PASSCODE);
}

/* Rate limiting, backed by the attempts table. */
export async function tooMany(env, kind, ip, max, windowSec) {
  const since = Math.floor(Date.now() / 1000) - windowSec;
  const r = await env.DB.prepare('SELECT COUNT(*) AS n FROM attempts WHERE kind = ?1 AND ip = ?2 AND at > ?3 AND ok = 0').bind(kind, ip, since).first();
  return (r && r.n) >= max;
}
async function tooManyOverall(env, kind, max, windowSec) {
  const since = Math.floor(Date.now() / 1000) - windowSec;
  const r = await env.DB.prepare('SELECT COUNT(*) AS n FROM attempts WHERE kind = ?1 AND at > ?2 AND ok = 0').bind(kind, since).first();
  return (r && r.n) >= max;
}
export async function recordAttempt(env, kind, ip, ok) {
  const now = Math.floor(Date.now() / 1000);
  await env.DB.batch([
    env.DB.prepare('INSERT INTO attempts (kind, ip, at, ok) VALUES (?1, ?2, ?3, ?4)').bind(kind, ip, now, ok ? 1 : 0),
    env.DB.prepare('DELETE FROM attempts WHERE at < ?1').bind(now - 7 * 86400),
  ]);
}

async function sign(env, version, exp) {
  return `${exp}.${version}.${b64u(await hmac(env.SESSION_SECRET, `${exp}.${version}`))}`;
}

function cookie(value, maxAge) {
  return `${COOKIE}=${value}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${maxAge}`;
}

/* Returns true when the request carries a valid session. */
export async function hasSession(request, env, settings) {
  if (!env.SESSION_SECRET) return false;
  const m = (request.headers.get('cookie') || '').match(new RegExp(`${COOKIE}=([^;]+)`));
  if (!m) return false;
  const [exp, version] = m[1].split('.');
  if (!(Number(exp) > Date.now() / 1000)) return false;
  if (String(version) !== String(settings.passcode_version || 1)) return false;
  return sameString(m[1], await sign(env, version, exp));
}

export async function login(request, env) {
  const ip = clientIp(request);
  if (!env.SESSION_SECRET) return { status: 503, body: { error: 'Sign-in is not configured.' } };
  if (await tooMany(env, 'login', ip, 5, 900)) return { status: 429, body: { error: 'Too many attempts. Try again in 15 minutes.' } };
  if (await tooManyOverall(env, 'login', 30, 3600)) return { status: 429, body: { error: 'Sign-in is paused for an hour after many failed attempts.' } };
  let pass = '';
  try { pass = String((await request.json()).passcode || ''); } catch { /* empty */ }
  const settings = await getSettings(env);
  if (!settings.passcode_hash && !env.ADMIN_PASSCODE) return { status: 503, body: { error: 'Sign-in is not configured.' } };
  const ok = pass.length > 0 && pass.length <= 200 && (await checkPasscode(env, settings, pass));
  await recordAttempt(env, 'login', ip, ok);
  if (!ok) {
    await new Promise((r) => setTimeout(r, 400));
    return { status: 401, body: { error: 'That passcode is not correct.' } };
  }
  await log(env, 'sign-in', `Signed in from ${ip}`);
  const exp = Math.floor(Date.now() / 1000) + SESSION_HOURS * 3600;
  return { status: 200, body: { ok: true }, cookie: cookie(await sign(env, settings.passcode_version || 1, exp), SESSION_HOURS * 3600) };
}

export const logoutCookie = () => cookie('', 0);

/* Change the passcode: needs the current one; ends every other session. */
export async function changePasscode(env, settings, current, next) {
  if (!(await checkPasscode(env, settings, String(current || '')))) return { status: 400, body: { error: 'The current passcode is not correct.' } };
  next = String(next || '');
  if (next.length < 10) return { status: 400, body: { error: 'Use at least 10 characters for the new passcode.' } };
  if (next.length > 200) return { status: 400, body: { error: 'That passcode is too long.' } };
  const version = Number(settings.passcode_version || 1) + 1;
  await setSetting(env, 'passcode_hash', await hashPasscode(next));
  await setSetting(env, 'passcode_version', version);
  await log(env, 'security', 'Passcode changed; all sessions signed out');
  const exp = Math.floor(Date.now() / 1000) + SESSION_HOURS * 3600;
  return { status: 200, body: { ok: true }, cookie: cookie(await sign(env, version, exp), SESSION_HOURS * 3600) };
}

export async function signOutEverywhere(env, settings) {
  const version = Number(settings.passcode_version || 1) + 1;
  await setSetting(env, 'passcode_version', version);
  await log(env, 'security', 'Signed out on every device');
  return { status: 200, body: { ok: true }, cookie: logoutCookie() };
}
