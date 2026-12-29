// Adds a staff account, or sets a new password and signs that person out everywhere.
//   npm run staff:add -- name@example.com "Name"          on this computer or server
//   npm run staff:add -- name@example.com "Name" --sql    prints SQL to run on Cloudflare D1
// The password is typed when asked, or read from STAFF_PASSWORD, so it is not left in the command history.
import { randomUUID } from 'node:crypto';
import { createInterface } from 'node:readline/promises';
import { fileURLToPath } from 'node:url';
import { hashPassword } from '../server/password.js';

const args = process.argv.slice(2), sqlOnly = args.includes('--sql');
const [email, name] = args.filter(a => a !== '--sql');
if (!/^\S+@\S+\.\S+$/.test(email || '') || !name) {
  console.error('Use: npm run staff:add -- name@example.com "Name"');
  process.exit(1);
}
let password = process.env.STAFF_PASSWORD;
if (!password) {
  const rl = createInterface({ input: process.stdin, output: process.stderr });
  password = await rl.question('Password (12 or more characters): ');
  rl.close();
}
if (password.length < 12) { console.error('The password needs 12 or more characters.'); process.exit(1); }

const values = [randomUUID(), email.toLowerCase(), await hashPassword(password), name, new Date().toISOString()];
const add = `INSERT INTO staff (id, email, password, name, created_at) VALUES (?, ?, ?, ?, ?)
  ON CONFLICT (email) DO UPDATE SET password = excluded.password, name = excluded.name`;
const out = "DELETE FROM sessions WHERE kind = 'staff' AND owner_id = (SELECT id FROM staff WHERE email = ?)";
if (sqlOnly) {
  const quote = v => `'${v.replaceAll("'", "''")}'`;
  let i = 0;
  console.log(add.replace(/\?/g, () => quote(values[i++])) + ';\n' + out.replace('?', () => quote(values[1])) + ';');
} else {
  const { openDatabase } = await import('../server/sqlite.js');
  const db = openDatabase(process.env.DATABASE || fileURLToPath(new URL('../data/shop.db', import.meta.url)));
  await db.batch([db.prepare(add).bind(...values), db.prepare(out).bind(values[1])]);
  db.close();
  console.log(`Staff account ready: ${email}`);
}
