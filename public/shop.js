// What every page of the shop shares: basket, sign-in, language, header and footer.
// A page's own code is in pages/ and its own screen is in its .html file:
//   page({
//     name     which page this is
//     title    t => the browser tab's title
//     needs    'user' when only signed-in buyers may open it
//     state    the page's own starting values
//     start    shop => runs once the server has answered
//     vals     shop => values for the page's template
//   })
const COLOR = { on: '#1C1A19', off: '#5C5753' };
const PAY = { invoice: 'p0', qpay: 'p1', transfer: 'p3' };
const STAGE = { cancelled: -1, awaiting: 1, paid: 2, sent: 3, delivered: 4 };
const ERR = { net: 'eNet', many: 'eMany', price: 'ePrice', wrong: 'badL' };
// Google refuses to sign people in inside the browsers of Facebook, Instagram and similar apps.
const IN_APP = /FBAN|FBAV|FB_IAB|Instagram|KAKAOTALK|Line\/|; wv\)/.test(navigator.userAgent);
const ABOUT = ['about', 'history', 'location'];
const MENU_ICONS = { products: 'bowl', guide: 'pot', company: 'company', about: 'people', track: 'truck', delivery: 'invoice' };
const EMPTY_DRAFT = { dist: '', addr: '', note: '', date: '', agree: false };

async function api(path, body) {
  let res, out;
  try {
    res = await fetch('/api/' + path, body ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) } : {});
    out = await res.json();
  } catch { throw { error: 'net' }; }
  if (!res.ok) throw out;
  return out;
}

// Small notes in the browser. `keep` stays; `hold` is forgotten when the tab closes.
const notes = store => (k, v) => {
  try {
    if (v === undefined) return JSON.parse(window[store].getItem('shop.' + k));
    window[store].setItem('shop.' + k, JSON.stringify(v));
  } catch { return null; }
};
const keep = notes('localStorage');
const hold = notes('sessionStorage');
const savedCart = () => {
  const c = keep('cart');
  return (Array.isArray(c) ? c : []).filter(x => x && P.some(p => p.id === x.id) && Number.isInteger(x.q) && x.q > 0 && x.q < 1000);
};

const money = n => (n == null ? '–' : String(n).replace(/\B(?=(\d{3})+$)/g, ' ') + ' ₮');
const shortDay = d => d.slice(5).replace('-', '.');
const countOf = e => Math.max(1, Math.min(999, parseInt(String(e.target.value).replace(/\D/g, ''), 10) || 1));
const roll = n => (n % 2 ? 'ra' : 'rb'); // changes each time, so the number's animation runs again
const productHref = id => 'product?id=' + id;

const orderOf = o => ({
  no: o.no, at: o.day, pay: PAY[o.pay], org: o.org, stage: STAGE[o.status], total: o.total, fee: o.fee,
  open: o.phone === undefined, lines: o.lines,
  f: { company: o.company, reg: o.reg, name: o.name, phone: o.phone, dist: o.district, addr: o.address, note: o.note, date: o.deliverOn },
});

// Prices, delivery fee, bank account and contact come from server/settings.js.
// Unknown ones stay as the [placeholders] in texts.js.
let SET = { prices: {}, deliveryFee: null, bank: null, seller: null, contact: null, address: null, hours: null, returns: null, examplePrices: false, qpay: false };
const blank = Object.fromEntries(Object.keys(T).map(l => [l, { ...T[l] }]));
function use(settings) {
  SET = settings;
  for (const l in T) Object.assign(T[l], {
    feeV: SET.deliveryFee == null ? blank[l].feeV : money(SET.deliveryFee),
    bankb: SET.bank || blank[l].bankb,
    sellerV: SET.seller || blank[l].makerV,
    contact: SET.contact || blank[l].contact,
    adrV: SET.address || blank[l].adrV,
    hrsV: SET.hours || blank[l].hrsV,
    retV: SET.returns || blank[l].retV,
    kMeS: SET.qpay ? blank[l].p1 + ' / ' + blank[l].p3 : blank[l].kMeS,
  });
}

class Shop extends ShopBase {
  constructor(def) {
    super();
    this.def = def;
    this.state = {
      lang: T[keep('lang')] ? keep('lang') : 'mn', cart: savedCart(),
      user: null, inn: !!keep('inn'), known: !!keep('known'), orders: [], google: !!keep('google'), newcomer: null,
      ready: def.needs !== 'user', stuck: false, busy: false, msg: '',
      drawer: false, nav: false, far: false, toast: false, und: null, bar: false, cp: '', f: {}, err: {}, ...def.state,
    };
  }
  get t() { return T[this.state.lang]; }

  setState(c) {
    super.setState(c);
    if (c.cart) keep('cart', c.cart);
    if (c.lang) keep('lang', c.lang);
    this.look?.();
  }

  componentDidMount() {
    addEventListener('keydown', e => { if (e.key === 'Escape' && (this.state.drawer || this.state.nav)) this.shut(); });
    addEventListener('scroll', () => { const far = scrollY > 24; if (far !== this.state.far) this.setState({ far }); }, { passive: true });
    // The basket is the same in every tab, and after the browser's Back button.
    addEventListener('storage', e => { if (e.key === 'shop.cart') super.setState({ cart: savedCart() }); });
    addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
    this.boot();
  }

  async boot() {
    let x;
    try { x = await api('boot'); } catch {
      // No answer from the server. Someone who is not signed in can still look around.
      if (this.def.needs === 'user') return this.state.inn ? this.setState({ stuck: true }) : this.toSignIn();
      return this.def.start?.(this);
    }
    use(x.settings);
    keep('settings', x.settings);
    keep('inn', !!x.user);
    keep('google', !!x.google);
    if (x.user) keep('known', true);
    if (!x.user && this.def.needs === 'user') return this.toSignIn();
    this.setState({ user: x.user, inn: !!x.user, orders: x.orders.map(orderOf), google: !!x.google, newcomer: x.newcomer });
    this.def.start?.(this);
    if (!this.leaving) this.setState({ ready: true });
  }

  /* ---------- moving between pages ---------- */

  leave(href) { this.leaving = true; location.replace(href); } // Back skips the page we leave
  toSignIn() {
    const here = this.def.name + location.search;
    this.leave(`${this.state.known ? 'signin' : 'signup'}?next=${encodeURIComponent(here)}`);
  }
  // After signing in, only go to our own pages. The same rule is in server/app.js.
  get next() {
    const n = new URLSearchParams(location.search).get('next') || '';
    return /^(checkout|payment|account|order\?no=[A-Z]+-\d+-\d+)$/.test(n) ? n : 'account';
  }
  entered(x) {
    keep('inn', true);
    keep('known', true);
    this.leave(this.next);
  }
  order() { if (this.state.cart.some(x => x.on)) location.href = 'checkout'; }

  /* ---------- basket ---------- */

  add(id, q) {
    const cart = this.state.cart.map(x => ({ ...x })), l = cart.find(x => x.id === id);
    if (l) l.q = Math.min(999, l.q + q); else cart.push({ id, q, on: true });
    this.setState({ cart, toast: true, und: null });
    clearTimeout(this.tm);
    this.tm = setTimeout(() => this.setState({ toast: false }), 2200);
  }
  drop(stays) {
    const old = this.state.cart;
    this.setState({ cart: old.filter(stays), und: old, toast: false });
    clearTimeout(this.tm);
    this.tm = setTimeout(() => this.setState({ und: null }), 6000);
  }
  setQ(id, q) {
    if (q < 1) return this.drop(x => x.id !== id);
    this.setState({ cart: this.state.cart.map(x => (x.id === id ? { ...x, q: Math.min(999, q) } : x)) });
  }
  get picked() { return this.state.cart.filter(x => x.on); }
  bill(lines) {
    const sub = lines.reduce((n, x) => n + SET.prices[x.id] * x.q, 0);
    return Number.isFinite(sub) ? { sub, total: sub + (lines.length ? SET.deliveryFee || 0 : 0) } : {};
  }

  /* ---------- panels ---------- */

  focus(id) { setTimeout(() => document.getElementById(id)?.focus({ preventScroll: true }), 60); }
  openCart() { this.setState({ drawer: true, nav: false, toast: false }); this.focus('cart-x'); }
  shut() { const id = this.state.drawer ? 'cart-b' : 'nav-b'; this.setState({ drawer: false, nav: false }); this.focus(id); }

  // On phones a bar with the total and the button stays at the bottom while the real button, `id`, is out of sight.
  watchBar(id) {
    this.look = () => {
      const r = document.getElementById(id)?.getBoundingClientRect();
      const bar = !!r && (r.bottom < 90 || r.top > innerHeight - 60);
      if (bar !== this.state.bar) this.setState({ bar });
    };
    addEventListener('scroll', this.look, { passive: true });
    addEventListener('resize', this.look);
    this.look();
  }

  /* ---------- forms ---------- */

  // One form field. Its text is kept in state.f[k].
  field(k, more = {}) {
    const { f, err, seen } = this.state, t = this.t;
    return {
      id: 'f-' + k, label: t[k], v: f[k], err: err[k] ? t[err[k]] : '', bad: String(!!err[k]), span: 'auto',
      set: e => this.setState({ f: { ...this.state.f, [k]: e.target.value }, err: { ...this.state.err, [k]: undefined } }),
      isIn: !more.opts, isSel: !!more.opts, type: 'text', mode: 'text', ac: 'off', ...more,
      ...(more.type === 'password' && { type: seen ? 'text' : 'password', eye: seen ? 'eyeoff' : 'eye', seen: String(!!seen), look: () => this.setState({ seen: !seen }) }),
    };
  }
  // Shows the errors and moves to the first one. True when there are none.
  fine(err) {
    this.setState({ err });
    const first = Object.keys(err).find(k => err[k]);
    if (first) setTimeout(() => document.getElementById('f-' + first)?.focus(), 50);
    return !first;
  }
  // Runs one request at a time and shows what went wrong.
  async send(ask, ok, bad) {
    if (this.state.busy) return;
    this.setState({ busy: true, msg: '' });
    let x, e;
    try { x = await ask(); } catch (err) { e = err; }
    this.setState({ busy: false });
    if (!e) return ok(x);
    if (e.error === 'signin') { keep('inn', false); return this.toSignIn(); }
    if (!e.fields) this.setState({ msg: ERR[e.error] || 'eBad' });
    bad?.(e);
  }
  signOut() {
    this.send(() => api('signout', {}), () => { keep('inn', false); hold('draft', EMPTY_DRAFT); location.href = './'; });
  }

  /* ---------- values for the templates ---------- */

  product(p) {
    const { lang, cart } = this.state, q = cart.find(x => x.id === p.id)?.q || 0;
    return {
      name: p[lang][0], desc: p[lang][1], ingr: p[lang][2], sub: lang === 'ko' ? p.en[0] : p.kr,
      dish: p.dish, card: p.card, pack: p.pack, href: productHref(p.id), g: p.g + (lang === 'mn' ? ' г' : ' g'), price: SET.prices[p.id] == null ? this.t.prS : money(SET.prices[p.id]), pcl: SET.prices[p.id] == null ? 'no' : '',
      alg: (p.soy ? this.t.soy + ' ' : '') + this.t.algS,
      nutrition: this.t.n.map((k, i) => ({ k, v: p.n[i] })),
      q, has: q > 0, none: !q, rc: roll(q), idP: 'qp-' + p.id,
      inc: () => this.setQ(p.id, q + 1), dec: () => this.setQ(p.id, q - 1), put: e => this.setQ(p.id, countOf(e)),
      addC: () => { this.add(p.id, 1); this.focus('qp-' + p.id); },
    };
  }
  // A line of the basket, or of a saved order, which has its own price.
  line(x) {
    const price = x.price ?? SET.prices[x.id];
    return {
      ...this.product(P.find(p => p.id === x.id)), q: x.q, rc: roll(x.q), idP: '', on: x.on,
      p1: money(price), sum: money(price == null ? null : price * x.q), del: () => this.setQ(x.id, 0),
      tick: () => this.setState({ cart: this.state.cart.map(c => (c.id === x.id ? { ...c, on: !c.on } : c)) }),
    };
  }
  // For the "aboutTop" piece.
  aboutTop(headA, headB, headP, pic) {
    const t = this.t;
    return {
      headA, headB, headP, topPic: pic ? `images/${pic}.webp` : '',
      tabs: [['about', t.abT], ['history', t.hiT], ['location', t.loT]].map(([href, l]) => ({ href, l, cur: href === this.def.name ? 'page' : 'false' })),
    };
  }
  steps(n) {
    const t = this.t;
    return [t.s1, t.s2, t.s3, t.s4].map((l, i) => ({ l, n: i + 1, cl: i + 1 < n ? 'dn' : '', done: i + 1 < n, todo: i + 1 >= n, cur: i + 1 === n ? 'step' : 'false' }));
  }
  get me() {
    const u = this.state.user || {}, t = this.t;
    return {
      t: u.org ? u.company : u.name,
      rows: [...(u.org ? [{ k: t.reg, v: u.reg }, { k: t.contactP, v: u.name }] : []), { k: t.phone, v: u.phone }, { k: t.mail, v: u.email }],
    };
  }

  renderVals() {
    const s = this.state, t = this.t, here = this.def.name, picked = this.picked, bill = this.bill(picked);
    const link = ([k, l]) => ({
      l, href: k, icon: MENU_ICONS[k], more: k === 'products' && here !== 'products', cur: here === k ? 'page' : 'false', cl: here === k || (k === 'products' && here === 'product') || (k === 'about' && ABOUT.includes(here)) ? 'is-on' : '',
    });
    const main = [['products', t.shop], ['guide', t.cook], ['company', t.forC], ['about', t.about]].map(link);
    const help = [['track', t.track], ['delivery', t.dpT]].map(link);
    const sum = a => a.reduce((n, x) => n + x.q, 0);
    document.title = this.def.title(t, this) + ' | K-AMT';
    document.documentElement.lang = s.lang;
    return {
      t, htmlLang: s.lang, ko: s.lang === 'ko' ? 'ko' : '', ready: s.ready, stuck: s.stuck,
      busy: s.busy, wait: String(!!s.busy), msg: s.msg ? t[s.msg] : '',
      langs: [['mn', 'MN'], ['ko', 'KR'], ['en', 'EN']].map(([k, l]) => ({ l, on: k === s.lang, pick: () => this.setState({ lang: k }) })),
      links: main, help, example: !!SET.examplePrices,
      acL: s.inn ? t.acc : s.known ? t.aIn : t.aUp, acHref: s.inn ? 'account' : s.known ? 'signin' : 'signup',
      bar: s.bar && !s.drawer && !s.nav, far: s.far, top: () => scrollTo({ top: 0, behavior: 'smooth' }),
      nav: s.nav, openNav: () => { this.setState({ nav: true }); this.focus('nav-x'); },
      drawer: s.drawer, openCart: () => this.openCart(), shut: () => this.shut(),
      google: s.google && !IN_APP, inApp: s.google && IN_APP, goHref: 'api/google?next=' + encodeURIComponent(this.next),
      toast: s.toast, canUndo: !!s.und, undo: () => { clearTimeout(this.tm); this.setState({ cart: s.und || s.cart, und: null }); },
      products: P.map(p => this.product(p)),
      lines: s.cart.map(x => this.line(x)), picked: picked.map(x => this.line(x)),
      count: sum(s.cart), hasCart: s.cart.length > 0, noCart: !s.cart.length, cannot: !picked.length,
      subt: money(bill.sub), total: money(bill.total), trc: roll(sum(picked)),
      order: () => this.order(),
      ...(s.ready ? this.def.vals?.(this, t, s) : {}),
    };
  }
}

function page(def) {
  const known = keep('settings'); // prices from the last visit, until the server answers
  if (known?.prices) use(known);
  PARTS.page = document.getElementById('page').innerHTML;
  startShop(class extends Shop { constructor() { super(def); } }, PARTS.shell);
}
