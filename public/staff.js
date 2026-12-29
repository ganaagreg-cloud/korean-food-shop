// The staff page: find an order, check the bank, close its invoice.
const T = {
  mn: {
    staff: 'Ажилтны хуудас', lang: 'Хэл', signin: 'Нэвтрэх', out: 'Гарах', email: 'И-мэйл', pw: 'Нууц үг',
    title: 'Захиалга ба нэхэмжлэх', owed: 'Төлөгдөөгүй нийт дүн', find: 'Дугаар, байгууллага эсвэл дүнгээр хайх',
    all: 'Бүгд', no: 'Дугаар', buyer: 'Захиалагч', status: 'Төлөв', total: 'Нийт дүн', none: 'Захиалга алга.', more: 'Цааш үзэх', x: 'Хаах',
    s: { awaiting: 'Төлбөр хүлээж буй', paid: 'Төлөгдсөн', sent: 'Хүргэлтэд', delivered: 'Хүргэгдсэн', cancelled: 'Цуцлагдсан' },
    closeT: 'Төлбөр орсон уу?', closeS: 'Банкны хуулгаас гүйлгээний утга, дүн хоёрыг тулгаад нэхэмжлэхийг хаана.', note: 'Гүйлгээний утга', owe: 'Төлөх дүн',
    got: 'Дансанд орсон дүн, ₮', differs: 'Дүн зөрж байна. Шалтгааныг тэмдэглэлд бичнэ үү.', noteO: 'Тэмдэглэл (заавал биш)', noteR: 'Тэмдэглэл', close: 'Нэхэмжлэх хаах',
    sendT: 'Хүргэлт', sendS: 'Захиалгыг хүргэлтийн компанид өгсний дараа тэмдэглэнэ.', send: 'Хүргэлтэд өгсөн', delS: 'Захиалагч хүлээн авсны дараа тэмдэглэнэ.', deliver: 'Хүргэгдсэн',
    items: 'Бараа', fee: 'Хүргэлт', who: 'Захиалагч ба хаяг', log: 'Түүх', why: 'Шалтгаан', back: 'Болих', reopen: 'Хаасныг буцаах', cancel: 'Захиалга цуцлах',
    k: { company: 'Байгууллага', reg: 'Регистр', name: 'Холбоо барих хүн', phone: 'Утас', email: 'И-мэйл', addr: 'Хаяг', on: 'Хүргэх өдөр', note: 'Жолоочид', paid: 'Орсон дүн' }, asap: 'Аль болох эрт',
    e: { placed: 'Захиалга ирсэн', close: 'Нэхэмжлэх хаасан', reopen: 'Хаасныг буцаасан', cancel: 'Захиалга цуцалсан', send: 'Хүргэлтэд өгсөн', deliver: 'Хүргэгдсэн' },
    done: { close: 'Нэхэмжлэх хаагдлаа', reopen: 'Нэхэмжлэх дахин нээгдлээ', cancel: 'Захиалга цуцлагдлаа', send: 'Хүргэлтэд өгсөн гэж тэмдэглэлээ', deliver: 'Хүргэгдсэн гэж тэмдэглэлээ' },
    err: { wrong: 'И-мэйл эсвэл нууц үг буруу байна.', many: 'Хэт олон удаа оролдлоо. 15 минутын дараа дахин оролдоно уу.', net: 'Холбогдож чадсангүй. Интернэтээ шалгана уу.', amount: 'Дансанд орсон дүнг бичнэ үү.', differs: 'Дүн зөрж байгаа шалтгааныг бичнэ үү.', reason: 'Шалтгаанаа бичнэ үү.', changed: 'Энэ захиалгыг өөр хүн өөрчилсөн байна. Шинэ төлөвийг шалгана уу.', server: 'Алдаа гарлаа. Дахин оролдоно уу.' },
  },
  en: {
    staff: 'Staff page', lang: 'Language', signin: 'Sign in', out: 'Sign out', email: 'Email', pw: 'Password',
    title: 'Orders and invoices', owed: 'Total not paid yet', find: 'Search by number, company or amount',
    all: 'All', no: 'Number', buyer: 'Buyer', status: 'Status', total: 'Total', none: 'No orders here.', more: 'Show more', x: 'Close',
    s: { awaiting: 'Waiting for payment', paid: 'Paid', sent: 'With delivery', delivered: 'Delivered', cancelled: 'Cancelled' },
    closeT: 'Has the money arrived?', closeS: 'Check the transfer note and the amount on the bank statement, then close the invoice.', note: 'Transfer note', owe: 'Amount due',
    got: 'Amount received, ₮', differs: 'The amount is different. Write the reason in the note.', noteO: 'Note (optional)', noteR: 'Note', close: 'Close invoice',
    sendT: 'Delivery', sendS: 'Mark this after you give the order to the delivery company.', send: 'Given to delivery', delS: 'Mark this after the buyer receives the order.', deliver: 'Delivered',
    items: 'Items', fee: 'Delivery', who: 'Buyer and address', log: 'History', why: 'Reason', back: 'Never mind', reopen: 'Undo closing', cancel: 'Cancel order',
    k: { company: 'Company', reg: 'Register number', name: 'Contact person', phone: 'Phone', email: 'Email', addr: 'Address', on: 'Delivery day', note: 'For the driver', paid: 'Received' }, asap: 'As soon as possible',
    e: { placed: 'Order placed', close: 'Invoice closed', reopen: 'Closing undone', cancel: 'Order cancelled', send: 'Given to delivery', deliver: 'Delivered' },
    done: { close: 'Invoice closed', reopen: 'Invoice is open again', cancel: 'Order cancelled', send: 'Marked as given to delivery', deliver: 'Marked as delivered' },
    err: { wrong: 'The email or password is wrong.', many: 'Too many tries. Please try again in 15 minutes.', net: 'Could not connect. Check your internet.', amount: 'Enter the amount received.', differs: 'Write why the amount is different.', reason: 'Write a reason.', changed: 'Someone else changed this order. Check the new status.', server: 'Something went wrong. Please try again.' },
  },
};
const TABS = ['awaiting', 'paid', 'sent', 'delivered', 'cancelled', ''];
const NEXT = { paid: 'send', sent: 'deliver' }, UNDO = { awaiting: 'cancel', paid: 'reopen' };
const won = n => String(n).replace(/\B(?=(\d{3})+$)/g, ' ') + ' ₮';
// Bank statements write 75,000.00: the part after the last dot is not whole tugriks.
const amountOf = v => Number(v.replace(/[.,]\d{1,2}$/, '').replace(/\D/g, ''));
const when = t => new Date(+new Date(t) + 288e5).toISOString().slice(0, 16).replaceAll('-', '.').replace('T', ' ');

async function api(path, body) {
  let res, out;
  try {
    res = await fetch('/api/staff/' + path, body ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) } : {});
    out = await res.json();
  } catch { throw { error: 'net' }; }
  if (!res.ok) throw out;
  return out;
}

class Staff extends ShopBase {
  constructor(p) {
    super(p);
    let lang = 'mn';
    try { if (localStorage.getItem('staff.lang') === 'en') lang = 'en'; } catch { /* private window */ }
    this.state = { lang, me: null, ready: false, em: '', pw: '', tab: 'awaiting', q: '', orders: [], more: false, counts: {}, o: null, amt: '', nt: '', why: '', asking: false, busy: false, msg: '', undoMsg: '', listMsg: '', toast: '' };
  }
  async componentDidMount() {
    window.addEventListener('keydown', e => {
      if (e.key === 'Escape' && this.state.o) this.shut();
      if (e.key === 'Enter' && !this.state.me && e.target.localName === 'input') this.signIn();
    });
    try { this.setState({ me: (await api('me')).name, ready: true }); this.load(); } catch (e) { this.setState({ ready: true, msg: e.error === 'signin' ? '' : e.error }); }
    // Keep the list fresh while the page is open.
    setInterval(() => { if (this.state.me && !this.state.o && !document.hidden && this.state.orders.length <= 50) this.load(); }, 60000);
  }
  gone() { this.setState({ me: null, o: null, orders: [], msg: '' }); }
  async signIn() {
    if (this.state.busy) return;
    this.setState({ busy: true, msg: '' });
    try {
      const { name } = await api('signin', { email: this.state.em, password: this.state.pw });
      this.setState({ me: name, pw: '', busy: false });
      this.load();
    } catch (e) { this.setState({ busy: false, msg: e.error }); }
  }
  async signOut() { try { await api('signout', {}); this.gone(); } catch (e) { this.setState({ listMsg: e.error }); } }
  async load(from = 0) {
    const { tab, q } = this.state, turn = this.turn = (this.turn || 0) + 1;
    try {
      const x = await api(`orders?status=${tab}&q=${encodeURIComponent(q)}&from=${from}`);
      if (turn !== this.turn) return; // a newer search is already on its way
      this.setState({ orders: from ? [...this.state.orders, ...x.orders] : x.orders, more: x.more, counts: x.counts, listMsg: '' });
    } catch (e) {
      if (turn !== this.turn) return;
      if (e.error === 'signin') this.gone(); else this.setState({ listMsg: e.error });
    }
  }
  show(o) { this.setState({ o, amt: '', nt: '', why: '', asking: false, msg: '', undoMsg: '' }); }
  async open(no) {
    this.from = document.activeElement;
    try { this.show((await api('orders/' + no)).order); setTimeout(() => document.getElementById('x')?.focus(), 60); } catch (e) { if (e.error === 'signin') this.gone(); else this.setState({ listMsg: e.error }); }
  }
  shut() { this.setState({ o: null }); this.from?.focus?.(); }
  async step(action, body, where) {
    if (this.state.busy) return;
    this.setState({ busy: true, msg: '', undoMsg: '' });
    try {
      const { order } = await api(`orders/${this.state.o.no}/${action}`, body);
      this.show(order);
      this.setState({ toast: action });
      clearTimeout(this.tm);
      this.tm = setTimeout(() => this.setState({ toast: '' }), 3500);
      this.load();
    } catch (e) {
      if (e.error === 'signin') this.gone();
      else { if (e.order) { this.show(e.order); this.load(); } this.setState({ [e.order ? 'msg' : where]: e.error }); }
    }
    this.setState({ busy: false });
  }
  renderVals() {
    const s = this.state, t = T[s.lang], o = s.o, next = o && NEXT[o.status], undo = o && UNDO[o.status];
    const say = k => (k ? t.err[k] || t.err.server : ''), set = k => e => this.setState({ [k]: e.target.value });
    const cl = x => (x === 'awaiting' ? 'wt' : ''), got = amountOf(s.amt);
    const count = k => (k ? s.counts[k]?.n || 0 : Object.values(s.counts).reduce((n, x) => n + x.n, 0));
    return {
      t, me: s.me, inn: !!s.me, out: s.ready && !s.me, busy: s.busy, msg: say(s.msg), undoMsg: say(s.undoMsg), listMsg: say(s.listMsg), toast: s.toast && t.done[s.toast],
      langs: [['mn', 'MN'], ['en', 'EN']].map(([k, l]) => ({ l, on: k === s.lang, pick: () => { this.setState({ lang: k }); document.documentElement.lang = k; try { localStorage.setItem('staff.lang', k); } catch { /* private window */ } } })),
      em: s.em, pw: s.pw, setEm: set('em'), setPw: set('pw'), signIn: () => this.signIn(), signOut: () => this.signOut(),
      owed: won(s.counts.awaiting?.total || 0), q: s.q,
      setQ: e => { this.setState({ q: e.target.value }); clearTimeout(this.tq); this.tq = setTimeout(() => this.load(), 250); },
      tabs: TABS.map(k => ({ l: k ? t.s[k] : t.all, n: count(k), on: s.tab === k, pick: () => { this.setState({ tab: k, orders: [], more: false }); this.load(); } })),
      orders: s.orders.map(x => ({ no: x.no, day: x.day, who: x.company || x.name, sub: x.company ? `${x.reg}, ${x.name}` : x.phone, st: t.s[x.status], cl: cl(x.status), total: won(x.total), open: () => this.open(x.no) })),
      none: !s.orders.length, more: s.more, loadMore: () => this.load(s.orders.length),
      hasOrd: !!o, shut: () => this.shut(), can: { close: o?.status === 'awaiting', next: !!next, undo: !!undo },
      amt: s.amt, nt: s.nt, why: s.why, setAmt: set('amt'), setNt: set('nt'), setWhy: set('why'),
      differs: !!o && !!got && got !== o.total, noteL: o && got && got !== o.total ? t.noteR : t.noteO,
      close: () => this.step('close', { amount: got, note: s.nt }, 'msg'),
      nextT: t.sendT, nextS: next === 'send' ? t.sendS : t.delS, nextL: next && t[next], next: () => this.step(next, {}, 'msg'),
      asking: s.asking, closed: !s.asking, undoL: undo && t[undo], askUndo: () => this.setState({ asking: !s.asking, undoMsg: '' }), undo: () => this.step(undo, { note: s.why }, 'undoMsg'),
      o: o ? {
        no: o.no, st: t.s[o.status], cl: cl(o.status), total: won(o.total), fee: o.fee ? won(o.fee) : '',
        lines: o.lines.map(l => ({ name: l.name, q: l.q, price: won(l.price), sum: won(l.price * l.q) })),
        rows: [[t.k.company, o.company], [t.k.reg, o.reg], [t.k.name, o.name], [t.k.phone, o.phone], [t.k.email, o.email], [t.k.addr, `${o.district}, ${o.address}`], [t.k.on, o.deliverOn.replaceAll('-', '.') || t.asap], [t.k.note, o.note], [t.k.paid, o.paidAmount == null ? '' : won(o.paidAmount)]].filter(r => r[1]).map(([k, v]) => ({ k, v })),
        events: o.events.map(e => ({ what: t.e[e.action], when: when(e.at), actor: e.actor, note: [e.amount == null ? '' : won(e.amount), e.note].filter(Boolean).join('. ') })),
      } : { lines: [], rows: [], events: [] },
    };
  }
}

startShop(Staff);
document.documentElement.lang = shop.state.lang;
