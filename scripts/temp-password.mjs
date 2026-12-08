// Sets a temporary admin password that must be changed at the next sign-in, and signs out every session.
// Usage: node scripts/temp-password.mjs --remote   (live site)   or   --local   (wrangler dev database)
// Prints the new password once. Send it to Sean privately (not by email with the username).
import { execFileSync } from 'node:child_process';
import { writeFileSync, rmSync } from 'node:fs';
import { hashPassword } from '../src/cms/auth.mjs';

const where = process.argv[2];
if (!['--remote', '--local'].includes(where)) { console.error('Usage: node scripts/temp-password.mjs --remote|--local'); process.exit(1); }
const ABC = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const pick = (n) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) => ABC[b % ABC.length]).join('');
const password = `Polley-${pick(4)}-${pick(4)}-${pick(4)}`;
const q = (v) => `'${JSON.stringify(v).replace(/'/g, "''")}'`;
const sql = `INSERT INTO settings (key, value, updated_at) VALUES ('passcode_hash', ${q(await hashPassword(password))}, datetime('now')) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at;
INSERT INTO settings (key, value, updated_at) VALUES ('must_change', 'true', datetime('now')) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at;
INSERT INTO settings (key, value, updated_at) VALUES ('reset_token', 'null', datetime('now')) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at;
INSERT INTO settings (key, value, updated_at) VALUES ('passcode_version', '2', datetime('now')) ON CONFLICT(key) DO UPDATE SET value = CAST(CAST(settings.value AS INTEGER) + 1 AS TEXT), updated_at = excluded.updated_at;
INSERT INTO activity (action, detail) VALUES ('security', 'A temporary password was set; it must be changed at the next sign-in. All sessions signed out.');
`;
const file = '.wrangler/temp-password.sql';
writeFileSync(file, sql);
try {
  execFileSync('npx', ['wrangler', 'd1', 'execute', 'polley-cms', where, '--file', file, '--yes'], { stdio: ['ignore', 'ignore', 'inherit'] });
} finally { rmSync(file, { force: true }); }
console.log(`Username: Sean\nTemporary password: ${password}`);
