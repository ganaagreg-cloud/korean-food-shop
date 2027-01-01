import assert from 'node:assert/strict';
import { createHash, randomUUID } from 'node:crypto';
import { beforeEach, test } from 'node:test';
import { handle } from '../server/app.js';
import { hashPassword } from '../server/password.js';
import realSettings from '../server/settings.js';
import { openDatabase } from '../server/sqlite.js';

const settings = { ...realSettings, deliveryFee: null, products: realSettings.products.map(p => ({ ...p, price: 25000 })) };
const hash = await hashPassword('staff password');
let db;

beforeEach(async () => {
  db = openDatabase(':memory:');
  await db.prepare('INSERT INTO staff VALUES (?, ?, ?, ?, ?)').bind('s1', 'staff@example.com', hash, 'Staff', '2026').run();
});

// One browser: it keeps its own cookies.
function browser(extra = {}) {
  const jar = {};
  const call = async (method, path, body, headers = {}) => {
    const res = await handle(new Request('http://shop.test' + path, {
      method, body: body === undefined ? undefined : JSON.stringify(body),
      headers: { ...(method === 'POST' ? { 'content-type': 'application/json' } : {}), cookie: Object.entries(jar).map(x => x.join('=')).join('; '), ...headers },
    }), { db, settings, ip: '1.1.1.1', secure: false, ...extra });
    for (const c of res.headers.getSetCookie()) { const [k, v] = c.split(';')[0].split('='); jar[k] = v; }
    const raw = await res.text();
    return { status: res.status, cookie: res.headers.get('set-cookie'), to: res.headers.get('location'), ...(raw && JSON.parse(raw)) };
  };
  return { jar, get: p => call('GET', p), post: (p, b = {}, h) => call('POST', p, b, h) };
}
const buyer = { org: true, company: 'Туршилт ХХК', reg: '1234567', name: 'Бат', phone: '+976 9911-2233', email: 'Buyer@Example.com', password: 'longenough1' };
const order = (more = {}) => ({ key: randomUUID(), district: 'Баянгол', address: '1-р хороо', agree: true, pay: 'invoice', lines: [{ id: 'soup', q: 2 }, { id: 'ribs', q: 1 }], total: 75000, ...more });
const signedUp = async (more = {}) => { const b = browser(); assert.equal((await b.post('/api/signup', { ...buyer, ...more })).status, 201); return b; };
const staff = async () => { const s = browser(); assert.equal((await s.post('/api/staff/signin', { email: 'staff@example.com', password: 'staff password' })).status, 200); return s; };

test('sign up, sign out, sign in', async () => {
  const b = await signedUp();
  assert.equal((await b.get('/api/boot')).user.phone, '99112233');
  await b.post('/api/signout');
  assert.equal((await b.get('/api/boot')).user, null);
  assert.equal((await b.post('/api/signin', { email: 'buyer@example.com', password: 'wrong' })).error, 'wrong');
  const ok = await b.post('/api/signin', { email: 'BUYER@example.com', password: 'longenough1' });
  assert.equal(ok.user.company, 'Туршилт ХХК');
  assert.match(ok.cookie, /HttpOnly; SameSite=Lax/);
  assert.equal((await browser({ secure: true }).post('/api/signin', { email: buyer.email, password: buyer.password })).cookie.endsWith('; Secure'), true);
  const row = await db.prepare('SELECT * FROM users').first();
  assert.ok(!JSON.stringify(row).includes('longenough1'));
});

test('sign-up checks every field and refuses a used email', async () => {
  const r = await browser().post('/api/signup', { org: true });
  assert.deepEqual(Object.keys(r.fields).sort(), ['company', 'email', 'name', 'phone', 'pw', 'reg']);
  await signedUp();
  assert.deepEqual((await browser().post('/api/signup', buyer)).fields, { email: 'eTaken' });
});

test('orders are saved with their own numbers and server prices', async () => {
  const b = await signedUp();
  const a = await b.post('/api/orders', order()), c = await b.post('/api/orders', order());
  assert.match(a.order.no, /^KA-\d{6}-001$/);
  assert.match(c.order.no, /-002$/);
  assert.equal(a.order.total, 75000);
  assert.equal(a.order.status, 'awaiting');
  assert.equal((await b.post('/api/orders', order({ total: 1 }))).error, 'price');
  assert.equal((await b.get('/api/boot')).orders.length, 2);
});

test('the same click sent twice makes one order', async () => {
  const b = await signedUp(), same = order();
  const [x, y] = await Promise.all([b.post('/api/orders', same), b.post('/api/orders', same)]);
  assert.equal(x.order.no, y.order.no);
  assert.equal((await b.get('/api/orders')).orders.length, 1);
});

test('many orders at once never share a number', async () => {
  const b = await signedUp();
  const all = await Promise.all(Array.from({ length: 12 }, () => b.post('/api/orders', order())));
  assert.equal(new Set(all.map(x => x.order.no)).size, 12);
});

test('bad orders are refused', async () => {
  assert.equal((await browser().post('/api/orders', order())).status, 401);
  const b = await signedUp();
  for (const lines of [[], [{ id: 'nope', q: 1 }], [{ id: 'soup', q: 0 }], [{ id: 'soup', q: 1.5 }], [{ id: 'soup', q: -3 }], [{ id: 'soup', q: 1 }, { id: 'soup', q: 1 }]])
    assert.equal((await b.post('/api/orders', order({ lines }))).error, 'lines');
  assert.equal((await b.post('/api/orders', order({ pay: 'qpay' }))).error, 'pay');
  assert.deepEqual((await b.post('/api/orders', order({ district: 'x', address: '', agree: false, deliverOn: '2020-01-01' }))).fields, { dist: 'eReq', addr: 'eReq', date: 'eReq', agree: 'eAgree' });
});

test('tracking needs the phone and hides personal details', async () => {
  const b = await signedUp(), { order: o } = await b.post('/api/orders', order()), other = browser();
  assert.equal((await other.post('/api/track', { no: o.no, phone: '88888888' })).status, 404);
  const seen = await other.post('/api/track', { no: o.no.toLowerCase(), phone: '99112233' });
  assert.equal(seen.order.status, 'awaiting');
  assert.ok(!/Туршилт|Бат|хороо|99112233|example/.test(JSON.stringify(seen)));
});

test('buyers never see each other, and cannot use the staff page', async () => {
  const b = await signedUp();
  const { order: o } = await b.post('/api/orders', order());
  const other = await signedUp({ email: 'two@example.com' });
  assert.equal((await other.get('/api/boot')).orders.length, 0);
  b.jar.shop_staff = b.jar.shop_user; // a buyer's session used as a staff session
  assert.equal((await b.get('/api/staff/orders')).status, 401);
  assert.equal((await b.get('/api/staff/orders/' + o.no)).status, 401);
  assert.equal((await b.post(`/api/staff/orders/${o.no}/close`, { amount: 75000 })).status, 401);
});

test('staff close an invoice once, with the right amount, and it is recorded', async () => {
  const b = await signedUp(), { order: o } = await b.post('/api/orders', order()), s = await staff();
  const path = `/api/staff/orders/${o.no}/`;
  assert.equal((await s.post(path + 'close', {})).error, 'amount');
  assert.equal((await s.post(path + 'close', { amount: 70000 })).error, 'differs');
  assert.equal((await s.post(path + 'send')).error, 'changed');
  const both = await Promise.all([s.post(path + 'close', { amount: 75000 }), s.post(path + 'close', { amount: 75000 })]);
  assert.deepEqual(both.map(x => x.status).sort(), [200, 409]);
  assert.equal((await b.get('/api/orders')).orders[0].status, 'paid');

  assert.equal((await s.post(path + 'reopen')).error, 'reason');
  assert.equal((await s.post(path + 'reopen', { note: 'Буруу захиалга' })).order.status, 'awaiting');
  assert.equal((await s.post(path + 'close', { amount: 70000, note: 'Үлдэгдлийг бэлнээр' })).order.paidAmount, 70000);
  await s.post(path + 'send');
  const end = (await s.post(path + 'deliver')).order;
  assert.equal(end.status, 'delivered');
  assert.deepEqual(end.events.map(e => e.action), ['placed', 'close', 'reopen', 'close', 'send', 'deliver']);
  assert.equal(end.events[1].actor, 'Staff');
});

test('staff can cancel an unpaid order but not a paid one', async () => {
  const b = await signedUp(), s = await staff();
  const { order: x } = await b.post('/api/orders', order()), { order: y } = await b.post('/api/orders', order());
  assert.equal((await s.post(`/api/staff/orders/${x.no}/cancel`, { note: 'Давхардсан' })).order.status, 'cancelled');
  await s.post(`/api/staff/orders/${y.no}/close`, { amount: 75000 });
  assert.equal((await s.post(`/api/staff/orders/${y.no}/cancel`, { note: 'x' })).error, 'changed');
});

test('staff find orders by number, company, register number and amount', async () => {
  const b = await signedUp(), s = await staff(), { order: o } = await b.post('/api/orders', order());
  for (const q of [o.no, 'Туршилт', '1234567', '99112233', '75 000', '75,000 ₮'])
    assert.equal((await s.get('/api/staff/orders?status=awaiting&q=' + encodeURIComponent(q))).orders.length, 1, q);
  for (const q of ['%', '_', '74000']) assert.equal((await s.get('/api/staff/orders?q=' + encodeURIComponent(q))).orders.length, 0, q);
  assert.deepEqual((await s.get('/api/staff/orders')).counts.awaiting, { n: 1, total: 75000 });
});

test('a delivery fee is added once it is set', async () => {
  const b = await signedUp();
  settings.deliveryFee = 5000;
  try { assert.equal((await b.post('/api/orders', order({ total: 80000 }))).order.total, 80000); } finally { settings.deliveryFee = null; }
});

test('other websites are refused and password guessing is slowed', async () => {
  const b = await signedUp();
  assert.equal((await b.post('/api/orders', order(), { origin: 'https://evil.test' })).status, 403);
  assert.equal((await b.post('/api/orders', order(), { origin: 'null' })).status, 403);
  assert.equal((await b.post('/api/orders', order(), { 'content-type': 'text/plain' })).status, 415);
  let last;
  for (let i = 0; i < 11; i++) last = await browser().post('/api/signin', { email: buyer.email, password: 'guess' + i });
  assert.equal(last.status, 429);
});

/* ---------- Continue with Google ---------- */

const keys = { google: { id: 'our-id', secret: 'our-secret' } };
const person = { iss: 'https://accounts.google.com', aud: 'our-id', exp: Date.now() / 1000 + 600, sub: 'g1', email: 'Bat@gmail.com', email_verified: true, name: 'Бат' };
// Goes to Google and back. `who` is what Google says about the person.
async function viaGoogle(b, who = {}, next = 'checkout', change = {}) {
  const out = new URL((await b.get('/api/google?next=' + encodeURIComponent(next))).to);
  const real = globalThis.fetch;
  globalThis.fetch = async (url, { body }) => {
    assert.equal(url, 'https://oauth2.googleapis.com/token');
    assert.equal(createHash('sha256').update(body.get('code_verifier')).digest('base64url'), out.searchParams.get('code_challenge'));
    assert.equal(body.get('redirect_uri'), out.searchParams.get('redirect_uri'));
    return Response.json({ id_token: `x.${Buffer.from(JSON.stringify({ ...person, ...who })).toString('base64url')}.x` });
  };
  try { return await b.get('/api/google/back?' + new URLSearchParams({ state: out.searchParams.get('state'), code: 'c', ...change })); } finally { globalThis.fetch = real; }
}

test('a new buyer signs up with Google, then signs in with one press', async () => {
  const b = browser(keys);
  assert.equal((await b.get('/api/boot')).google, true);
  assert.equal((await viaGoogle(b)).to, '/signup?google=new&next=checkout');
  const boot = await b.get('/api/boot');
  assert.deepEqual([boot.user, boot.newcomer], [null, { name: 'Бат', email: 'bat@gmail.com' }]);
  assert.deepEqual(Object.keys((await b.post('/api/signup', { google: true, org: true })).fields).sort(), ['company', 'name', 'phone', 'reg']);
  const made = await b.post('/api/signup', { google: true, org: false, name: 'Бат', phone: '99112233', email: 'other@example.com' });
  assert.deepEqual([made.status, made.user.email], [201, 'bat@gmail.com']);
  assert.equal((await b.post('/api/signup', { google: true, org: false, name: 'x', phone: '99112233' })).status, 410);

  const phone = browser(keys);
  assert.equal((await viaGoogle(phone, { email: 'renamed@gmail.com' }, 'https://evil.test')).to, '/account');
  assert.equal((await phone.get('/api/boot')).user.email, 'bat@gmail.com');
  for (const password of ['', undefined]) assert.equal((await browser().post('/api/signin', { email: 'bat@gmail.com', password })).error, 'wrong');
});

test('an older account goes to the person Google confirms, and its password stops', async () => {
  const old = await signedUp({ email: 'bat@gmail.com' }), b = browser(keys);
  assert.equal((await viaGoogle(b)).to, '/checkout');
  assert.equal((await b.get('/api/boot')).user.company, 'Туршилт ХХК');
  assert.equal((await old.get('/api/boot')).user, null);
  assert.equal((await browser().post('/api/signin', { email: 'bat@gmail.com', password: buyer.password })).error, 'wrong');
  assert.match((await viaGoogle(browser(keys), { sub: 'g2' })).to, /google=taken/);
});

test('an address Google does not run never takes over an account', async () => {
  const old = await signedUp();
  assert.match((await viaGoogle(browser(keys), { email: buyer.email })).to, /^\/signin\?google=taken/);
  assert.ok((await old.get('/api/boot')).user);
  assert.equal((await viaGoogle(browser(keys), { email: buyer.email, hd: 'example.com' })).to, '/checkout');
});

test('wrong answers from Google are refused', async () => {
  for (const who of [{ aud: 'someone-else' }, { iss: 'https://evil.test' }, { exp: 1 }, { email_verified: false }])
    assert.match((await viaGoogle(browser(keys), who)).to, /google=failed/);
  assert.match((await viaGoogle(browser(keys), {}, 'checkout', { state: 'forged' })).to, /google=failed/);
  assert.match((await browser(keys).get('/api/google/back?code=c&state=')).to, /google=failed/);
  assert.equal((await viaGoogle(browser(keys), {}, 'checkout', { error: 'access_denied' })).to, '/signin?next=checkout');
});

test('without Google keys there is no Google button', async () => {
  assert.equal((await browser().get('/api/boot')).google, false);
  assert.equal((await browser().get('/api/google')).to, '/signin');
});
