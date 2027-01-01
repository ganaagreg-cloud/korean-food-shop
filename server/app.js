// The whole API. It gets a standard Request and returns a standard Response, and talks to the
// database through Cloudflare D1's interface, so the same code runs on Cloudflare (cloudflare.js)
// and on an ordinary server (node.js + sqlite.js).
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { googlePage, googlePerson } from './google.js';
import { checkPassword, hashPassword } from './password.js';

const DAY = 864e5;
const SESSION_DAYS = { user: 30, staff: 1 };
const PAGE = 50;

class Fail extends Error {
  constructor(status, code, fields) { super(code); Object.assign(this, { status, code, fields }); }
}
const json = (body, status = 200, headers = {}) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', ...headers } });

const iso = (t = Date.now()) => new Date(t).toISOString();
// Mongolia is UTC+8 all year.
const localDay = (t = Date.now()) => iso(+new Date(t) + 8 * 36e5).slice(0, 10);
const sha = v => createHash('sha256').update(v).digest('hex');
const text = (v, max) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '');
const digits = v => text(v, 40).replace(/\D/g, '').replace(/^976(?=\d{8}$)/, '');
const emailOf = v => text(v, 200).toLowerCase();

/* ---------- sessions and limits ---------- */

const cookieName = kind => 'shop_' + kind; // user, staff, google (on the way to Google), new (back from it)
const cookie = (kind, value, seconds, secure) =>
  `${cookieName(kind)}=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${seconds}${secure ? '; Secure' : ''}`;
const tokenOf = (c, kind) =>
  (c.request.headers.get('cookie') || '').split(/;\s*/).find(x => x.startsWith(cookieName(kind) + '='))?.split('=')[1];

async function startSession(c, kind, ownerId) {
  const token = randomBytes(32).toString('base64url');
  const days = SESSION_DAYS[kind];
  await c.db.batch([
    c.db.prepare('DELETE FROM sessions WHERE expires_at < ?').bind(iso()),
    c.db.prepare('INSERT INTO sessions (token_hash, kind, owner_id, expires_at) VALUES (?, ?, ?, ?)')
      .bind(sha(token), kind, ownerId, iso(Date.now() + days * DAY)),
  ]);
  return { 'set-cookie': cookie(kind, token, days * 86400, c.secure) };
}
async function endSession(c, kind) {
  const token = tokenOf(c, kind);
  if (token) await c.db.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(sha(token)).run();
  return json({ ok: true }, 200, { 'set-cookie': cookie(kind, '', 0, c.secure) });
}
async function whoIs(c, kind) {
  const token = tokenOf(c, kind);
  if (!token) return null;
  const table = kind === 'staff' ? 'staff' : 'users';
  return c.db.prepare(`SELECT t.* FROM sessions s JOIN ${table} t ON t.id = s.owner_id
    WHERE s.token_hash = ? AND s.kind = ? AND s.expires_at > ?`).bind(sha(token), kind, iso()).first();
}
async function must(c, kind) {
  const who = await whoIs(c, kind);
  if (!who) throw new Fail(401, 'signin');
  return who;
}

// Counts tries per bucket; too many in the window are refused.
async function limit(c, bucket, max, minutes) {
  const since = iso(Date.now() - minutes * 6e4);
  const { n } = await c.db.prepare('SELECT COUNT(*) AS n FROM attempts WHERE bucket = ? AND at > ?').bind(bucket, since).first();
  if (n >= max) throw new Fail(429, 'many');
  await c.db.batch([
    c.db.prepare('DELETE FROM attempts WHERE at < ?').bind(iso(Date.now() - DAY)),
    c.db.prepare('INSERT INTO attempts (bucket, at) VALUES (?, ?)').bind(bucket, iso()),
  ]);
}

async function login(c, kind) {
  const email = emailOf(c.body.email);
  await limit(c, `login-ip:${c.ip}`, 60, 15);
  const bucket = `login:${kind}:${c.ip}:${email}`;
  await limit(c, bucket, 10, 15);
  const table = kind === 'staff' ? 'staff' : 'users';
  const who = await c.db.prepare(`SELECT * FROM ${table} WHERE email = ?`).bind(email).first();
  const password = typeof c.body.password === 'string' ? c.body.password.slice(0, 200) : '';
  if (!(await checkPassword(password, who?.password))) throw new Fail(401, 'wrong');
  await c.db.prepare('DELETE FROM attempts WHERE bucket = ?').bind(bucket).run(); // only wrong tries count
  return { who, headers: await startSession(c, kind, who.id) };
}

/* ---------- what the pages receive ---------- */

const userView = u => ({ org: !!u.org, company: u.company, reg: u.reg, name: u.name, phone: u.phone, email: u.email });

// `open` is for tracking by number and phone: it leaves out names, addresses and contacts.
const orderView = (o, items, open = false) => ({
  no: o.no, status: o.status, pay: o.pay, org: !!o.org, day: localDay(o.created_at).replaceAll('-', '.'),
  subtotal: o.subtotal, fee: o.delivery_fee, total: o.total,
  lines: items.filter(i => i.order_id === o.id).map(i => ({ id: i.product_id, name: i.name, g: i.grams, price: i.price, q: i.qty })),
  ...(open ? {} : { company: o.company, reg: o.reg, name: o.name, phone: o.phone, email: o.email, district: o.district, address: o.address, note: o.note, deliverOn: o.deliver_on }),
});

async function itemsOf(c, orders) {
  if (!orders.length) return [];
  const { results } = await c.db.prepare(
    `SELECT * FROM order_items WHERE order_id IN (${orders.map(() => '?').join()}) ORDER BY line`).bind(...orders.map(o => o.id)).all();
  return results;
}
async function ordersOf(c, user) {
  const { results } = await c.db.prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC LIMIT ?').bind(user.id, PAGE).all();
  const items = await itemsOf(c, results);
  return results.map(o => orderView(o, items));
}

/* ---------- shop ---------- */

async function boot(c) {
  const user = await whoIs(c, 'user');
  const { products, deliveryFee, bank, seller, contact, address, hours, returns, examplePrices, qpay } = c.settings;
  return json({
    settings: { prices: Object.fromEntries(products.map(p => [p.id, p.price])), deliveryFee, bank, seller, contact, address, hours, returns, examplePrices, qpay },
    user: user && userView(user), orders: user ? await ordersOf(c, user) : [],
    google: !!c.google, newcomer: user ? null : await newcomer(c).then(n => n && { name: n.name, email: n.email }),
  });
}

/* ---------- Continue with Google ---------- */

const go = (path, cookies = []) => {
  const headers = new Headers({ location: path, 'cache-control': 'no-store' });
  for (const x of cookies) headers.append('set-cookie', x);
  return new Response(null, { status: 302, headers });
};
// After signing in, only go to our own pages. The same rule is in public/shop.js.
const safeNext = n => (/^(checkout|payment|account|order\?no=[A-Z]+-\d+-\d+)$/.test(n) ? n : 'account');

async function newcomer(c) {
  const token = tokenOf(c, 'new');
  return token ? c.db.prepare('SELECT * FROM newcomers WHERE token_hash = ? AND expires_at > ?').bind(sha(token), iso()).first() : null;
}

function googleStart(c) {
  if (!c.google) return go('/signin');
  const state = randomBytes(24).toString('base64url'), verifier = randomBytes(32).toString('base64url');
  const next = safeNext(c.url.searchParams.get('next') || '');
  return go(googlePage(c.google, c.url, state, verifier),
    [cookie('google', `${state}.${verifier}.${encodeURIComponent(next)}`, 600, c.secure)]);
}

async function googleBack(c) {
  const [state, verifier, kept] = (tokenOf(c, 'google') || '').split('.');
  const next = safeNext(decodeURIComponent(kept || '')), done = cookie('google', '', 0, c.secure);
  const again = why => go(`/signin?${new URLSearchParams({ ...(why && { google: why }), next })}`, [done]);
  const code = c.url.searchParams.get('code');
  // The state proves that this browser started the sign-in, not another website.
  if (!c.google || !state || c.url.searchParams.get('state') !== state) return again('failed');
  if (c.url.searchParams.get('error') === 'access_denied') return again();
  if (!code) return again('failed');

  let who;
  try {
    await limit(c, `google:${c.ip}`, 60, 15);
    who = await googlePerson(c.google, c.url, code, verifier);
  } catch (e) { console.error(e); }
  if (!who) return again('failed');

  let user = await c.db.prepare('SELECT * FROM users WHERE google = ?').bind(who.id).first();
  if (!user) {
    user = await c.db.prepare('SELECT * FROM users WHERE email = ?').bind(who.email).first();
    if (user && (user.google || !who.owns)) return again('taken');
    // The shop never checked who typed this address at sign-up, but Google did. So the account goes to
    // Google's person, and the old password and sign-ins, which may be someone else's, stop working.
    if (user) {
      await c.db.batch([
        c.db.prepare("UPDATE users SET google = ?, password = '' WHERE id = ?").bind(who.id, user.id),
        c.db.prepare("DELETE FROM sessions WHERE kind = 'user' AND owner_id = ?").bind(user.id),
      ]);
    }
  }
  if (user) return go('/' + next, [done, (await startSession(c, 'user', user.id))['set-cookie']]);

  const token = randomBytes(32).toString('base64url');
  await c.db.batch([
    c.db.prepare('DELETE FROM newcomers WHERE expires_at < ? OR google = ?').bind(iso(), who.id),
    c.db.prepare('INSERT INTO newcomers (token_hash, google, email, name, expires_at) VALUES (?, ?, ?, ?, ?)')
      .bind(sha(token), who.id, who.email, text(who.name, 100), iso(Date.now() + 36e5)),
  ]);
  return go(`/signup?${new URLSearchParams({ google: 'new', next })}`, [done, cookie('new', token, 3600, c.secure)]);
}

/* ---------- accounts and orders ---------- */

async function signUp(c) {
  const b = c.body, org = b.org !== false;
  // With Google, the email comes from Google and there is no password.
  const from = b.google === true ? await newcomer(c) : null;
  if (b.google === true && !from) throw new Fail(410, 'google');
  const u = {
    id: randomUUID(), email: from ? from.email : emailOf(b.email), org: org ? 1 : 0, company: org ? text(b.company, 200) : '',
    reg: org ? text(b.reg, 20) : '', name: text(b.name, 100), phone: digits(b.phone),
  };
  const password = typeof b.password === 'string' ? b.password : '';
  const bad = {};
  if (org && !u.company) bad.company = 'eReq';
  if (org && !/^\d{7}$/.test(u.reg)) bad.reg = 'eReg';
  if (!u.name) bad.name = 'eReq';
  if (!/^\d{8}$/.test(u.phone)) bad.phone = 'ePhone';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(u.email)) bad.email = 'eMail';
  if (!from && (password.length < 8 || password.length > 200)) bad.pw = 'ePw';
  if (Object.keys(bad).length) throw new Fail(422, 'fields', bad);

  await limit(c, `signup:${c.ip}`, 20, 60);
  const hash = from ? '' : await hashPassword(password);
  const { meta } = await c.db.prepare(`INSERT INTO users (id, email, password, org, company, reg, name, phone, created_at, google)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT DO NOTHING`)
    .bind(u.id, u.email, hash, u.org, u.company, u.reg, u.name, u.phone, iso(), from?.google ?? null).run();
  if (!meta.changes) throw new Fail(409, 'fields', { email: 'eTaken' });
  if (from) await c.db.prepare('DELETE FROM newcomers WHERE google = ?').bind(from.google).run();
  return json({ user: userView(u), orders: [] }, 201, await startSession(c, 'user', u.id));
}

async function signIn(c) {
  const { who, headers } = await login(c, 'user');
  return json({ user: userView(who), orders: await ordersOf(c, who) }, 200, headers);
}

async function placeOrder(c) {
  const user = await must(c, 'user'), b = c.body, s = c.settings;
  const key = text(b.key, 60);
  if (key.length < 16) throw new Fail(400, 'request');
  const mine = async () => {
    const o = await c.db.prepare('SELECT * FROM orders WHERE user_id = ? AND request_key = ?').bind(user.id, key).first();
    return o && orderView(o, await itemsOf(c, [o]));
  };
  const before = await mine();
  if (before) return json({ order: before });

  const bad = {}, district = text(b.district, 60), address = text(b.address, 300), deliverOn = text(b.deliverOn, 10);
  if (!s.districts.includes(district)) bad.dist = 'eReq';
  if (!address) bad.addr = 'eReq';
  if (deliverOn && !(/^\d{4}-\d\d-\d\d$/.test(deliverOn) && deliverOn >= localDay())) bad.date = 'eReq';
  if (b.agree !== true) bad.agree = 'eAgree';
  if (Object.keys(bad).length) throw new Fail(422, 'fields', bad);

  const pay = user.org ? 'invoice' : 'transfer';
  if (b.pay !== pay) throw new Fail(422, 'pay'); // QPay goes here once it is connected

  // Prices always come from the server, never from the browser.
  const lines = (Array.isArray(b.lines) ? b.lines : []).map(l => ({ p: s.products.find(p => p.id === l?.id), q: l?.q }));
  if (!lines.length || new Set(lines.map(l => l.p)).size !== lines.length ||
    lines.some(l => !l.p || !Number.isInteger(l.q) || l.q < 1 || l.q > 999)) throw new Fail(422, 'lines');
  const subtotal = lines.reduce((n, l) => n + l.p.price * l.q, 0);
  const total = subtotal + (s.deliveryFee ?? 0);
  // The buyer saw this total. If a price changed meanwhile, show the new one first.
  if (b.total !== total) throw new Fail(409, 'price');

  await limit(c, `order:${user.id}`, 30, 60);
  const id = randomUUID(), now = iso(), day = localDay().replaceAll('-', '').slice(2);
  try {
    await c.db.batch([
      c.db.prepare('INSERT INTO counters (day, n) VALUES (?, 1) ON CONFLICT (day) DO UPDATE SET n = n + 1').bind(day),
      c.db.prepare(`INSERT INTO orders (id, no, user_id, request_key, status, pay, org, company, reg, name, phone, email,
          district, address, note, deliver_on, subtotal, delivery_fee, total, created_at)
        SELECT ?, ? || printf('%03d', n), ?, ?, 'awaiting', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? FROM counters WHERE day = ?`)
        .bind(id, `${s.orderPrefix}-${day}-`, user.id, key, pay, user.org, user.company, user.reg, user.name, user.phone, user.email,
          district, address, text(b.note, 300), deliverOn, subtotal, s.deliveryFee ?? null, total, now, day),
      ...lines.map((l, i) => c.db.prepare('INSERT INTO order_items (order_id, line, product_id, name, grams, price, qty) VALUES (?, ?, ?, ?, ?, ?, ?)')
        .bind(id, i, l.p.id, l.p.name, l.p.grams, l.p.price, l.q)),
      c.db.prepare("INSERT INTO order_events (order_id, at, actor, action) VALUES (?, ?, ?, 'placed')").bind(id, now, user.name),
    ]);
  } catch (e) {
    const twin = await mine(); // the same click arrived twice at the same moment
    if (twin) return json({ order: twin });
    throw e;
  }
  return json({ order: await mine() }, 201);
}

async function track(c) {
  await limit(c, `track:${c.ip}`, 30, 15);
  const o = await c.db.prepare('SELECT * FROM orders WHERE no = ? AND phone = ?').bind(text(c.body.no, 30).toUpperCase(), digits(c.body.phone)).first();
  if (!o) throw new Fail(404, 'none');
  return json({ order: orderView(o, await itemsOf(c, [o]), true) });
}

/* ---------- staff ---------- */

// action: [status it needs, status it gives]
const STEPS = {
  close: ['awaiting', 'paid'],
  reopen: ['paid', 'awaiting'],
  cancel: ['awaiting', 'cancelled'],
  send: ['paid', 'sent'],
  deliver: ['sent', 'delivered'],
};

async function staffOrders(c) {
  await must(c, 'staff');
  const status = c.url.searchParams.get('status') || '', q = text(c.url.searchParams.get('q'), 60);
  const from = Math.max(0, parseInt(c.url.searchParams.get('from'), 10) || 0);
  const where = [], args = [];
  if (status) { where.push('status = ?'); args.push(status); }
  if (q) {
    // The number, company, register number, phone, or the exact amount from the bank statement.
    const like = `%${q.replace(/[\\%_]/g, '\\$&')}%`;
    where.push("(no LIKE ? ESCAPE '\\' OR company LIKE ? ESCAPE '\\' OR name LIKE ? ESCAPE '\\' OR reg = ? OR phone = ? OR total = ?)");
    args.push(like, like, like, q, digits(q), /^[\d\s,.]+₮?$/.test(q) ? Number(q.replace(/\D/g, '')) : -1);
  }
  const cond = where.length ? 'WHERE ' + where.join(' AND ') : '';
  const { results } = await c.db.prepare(
    `SELECT * FROM orders ${cond} ORDER BY created_at ${status === 'awaiting' ? 'ASC' : 'DESC'}, no LIMIT ? OFFSET ?`).bind(...args, PAGE + 1, from).all();
  const orders = results.slice(0, PAGE), items = await itemsOf(c, orders);
  const { results: counts } = await c.db.prepare('SELECT status, COUNT(*) AS n, SUM(total) AS total FROM orders GROUP BY status').all();
  return json({ orders: orders.map(o => orderView(o, items)), more: results.length > PAGE, counts: Object.fromEntries(counts.map(x => [x.status, { n: x.n, total: x.total }])) });
}

async function staffOrder(c, no) {
  const o = await c.db.prepare('SELECT * FROM orders WHERE no = ?').bind(no).first();
  if (!o) throw new Fail(404, 'none');
  const { results } = await c.db.prepare('SELECT at, actor, action, amount, note FROM order_events WHERE order_id = ? ORDER BY id').bind(o.id).all();
  return { row: o, view: { ...orderView(o, await itemsOf(c, [o])), paidAmount: o.paid_amount, events: results } };
}

async function staffStep(c, no, action) {
  const who = await must(c, 'staff');
  const [need, next] = STEPS[action];
  const { row: o } = await staffOrder(c, no);
  const note = text(c.body.note, 300);
  let amount = null;
  if (action === 'close') {
    amount = c.body.amount;
    if (!Number.isSafeInteger(amount) || amount < 1) throw new Fail(422, 'amount');
    if (amount !== o.total && !note) throw new Fail(422, 'differs');
  }
  if ((action === 'reopen' || action === 'cancel') && !note) throw new Fail(422, 'reason');

  // Both lines check the status again, so two people cannot do the same step twice.
  const done = await c.db.batch([
    c.db.prepare(`INSERT INTO order_events (order_id, at, actor, action, amount, note)
      SELECT id, ?, ?, ?, ?, ? FROM orders WHERE id = ? AND status = ?`).bind(iso(), who.name, action, amount, note, o.id, need),
    c.db.prepare(`UPDATE orders SET status = ?, paid_amount = CASE ? WHEN 'close' THEN ? WHEN 'reopen' THEN NULL ELSE paid_amount END
      WHERE id = ? AND status = ?`).bind(next, action, amount, o.id, need),
  ]);
  const { view } = await staffOrder(c, no);
  if (!done[1].meta.changes) return json({ error: 'changed', order: view }, 409);
  return json({ order: view });
}

/* ---------- routes ---------- */

const ROUTES = {
  'GET /api/boot': boot,
  'POST /api/signup': signUp,
  'POST /api/signin': signIn,
  'GET /api/google': googleStart,
  'GET /api/google/back': googleBack,
  'POST /api/signout': c => endSession(c, 'user'),
  'GET /api/orders': async c => json({ orders: await ordersOf(c, await must(c, 'user')) }),
  'POST /api/orders': placeOrder,
  'POST /api/track': track,
  'GET /api/staff/me': async c => json({ name: (await must(c, 'staff')).name }),
  'POST /api/staff/signin': async c => { const { who, headers } = await login(c, 'staff'); return json({ name: who.name }, 200, headers); },
  'POST /api/staff/signout': c => endSession(c, 'staff'),
  'GET /api/staff/orders': staffOrders,
};

// ctx: { db, ip, secure, settings, google }
export async function handle(request, ctx) {
  const c = { ...ctx, request, url: new URL(request.url), body: {} };
  try {
    if (request.method === 'POST') {
      // Other websites cannot send orders or close invoices with a visitor's sign-in.
      const origin = request.headers.get('origin');
      if (origin && (!URL.canParse(origin) || new URL(origin).host !== c.url.host)) throw new Fail(403, 'origin');
      if (!/^application\/json\b/.test(request.headers.get('content-type') || '')) throw new Fail(415, 'request');
      const raw = await request.text();
      if (raw.length > 50_000) throw new Fail(413, 'request');
      try { c.body = JSON.parse(raw); } catch { throw new Fail(400, 'request'); }
      if (!c.body || typeof c.body !== 'object') throw new Fail(400, 'request');
    }
    const { pathname } = c.url, route = ROUTES[`${request.method} ${pathname}`];
    if (route) return await route(c);
    const one = /^\/api\/staff\/orders\/([A-Z]+-\d{6}-\d+)(?:\/([a-z]+))?$/.exec(pathname);
    if (one && request.method === 'GET' && !one[2]) { await must(c, 'staff'); return json({ order: (await staffOrder(c, one[1])).view }); }
    if (one && request.method === 'POST' && Object.hasOwn(STEPS, one[2] || '')) return await staffStep(c, one[1], one[2]);
    throw new Fail(404, 'none');
  } catch (e) {
    if (e instanceof Fail) return json({ error: e.code, fields: e.fields }, e.status);
    console.error(e);
    return json({ error: 'server' }, 500);
  }
}
