import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';

// scrypt N=2^14, r=8, p=5: one of the settings OWASP recommends, using 16 MB of memory.
const N = 16384, R = 8, P = 5;

const derive = (password, salt, n, r, p) => new Promise((ok, fail) =>
  scrypt(password.normalize('NFKC'), salt, 32, { N: n, r, p, maxmem: 64 * 1024 * 1024 },
    (err, key) => (err ? fail(err) : ok(key))));

export async function hashPassword(password) {
  const salt = randomBytes(16);
  const key = await derive(password, salt, N, R, P);
  return ['scrypt', N, R, P, salt.toString('base64'), key.toString('base64')].join('$');
}

// With no stored hash it still does the work, so the reply time does not reveal which emails exist.
export async function checkPassword(password, stored) {
  const [, n, r, p, salt, key] = (stored || `scrypt$${N}$${R}$${P}$AAAAAAAAAAAAAAAAAAAAAA==$`).split('$');
  const got = await derive(password, Buffer.from(salt, 'base64'), +n, +r, +p);
  const want = Buffer.from(key, 'base64');
  return want.length === got.length && timingSafeEqual(want, got);
}
