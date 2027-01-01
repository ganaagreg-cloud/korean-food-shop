const draft = { ...EMPTY_DRAFT, ...hold('draft') };

// The same order sent twice, for example after a lost connection, must stay one order.
function keyFor(order) {
  const same = JSON.stringify(order), old = hold('key');
  if (old?.same === same) return old.key;
  const key = Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join('');
  hold('key', { same, key });
  return key;
}

page({
  name: 'payment',
  needs: 'user',
  title: t => t.s3,
  state: { pay: '' },
  start: shop => {
    if (!shop.picked.length) return shop.leave('cart');
    if (!draft.dist || !draft.addr.trim() || !draft.agree) return shop.leave('checkout');
    shop.setState({ pay: shop.state.user.org ? 'p0' : 'p3' });
  },
  vals: (shop, t, s) => {
    const u = s.user, picked = shop.picked, bill = shop.bill(picked), today = new Date(Date.now() + 288e5).toISOString().slice(0, 10).replaceAll('-', '.');
    const place = () => {
      const order = {
        pay: Object.keys(PAY).find(k => PAY[k] === s.pay), lines: picked.map(x => ({ id: x.id, q: x.q })), total: bill.total,
        district: draft.dist, address: draft.addr, note: draft.note, deliverOn: draft.date, agree: draft.agree,
      };
      shop.send(() => api('orders', { key: keyFor({ ...order, user: u.email }), ...order }), x => {
        keep('cart', s.cart.filter(y => !y.on));
        hold('draft', EMPTY_DRAFT);
        hold('key', null);
        shop.leave('order?no=' + x.order.no);
      }, e => {
        if (e.fields) { hold('draftErr', e.fields); shop.leave('checkout'); }
        if (e.error === 'price') api('boot').then(b => { use(b.settings); shop.setState({}); }, () => {});
      });
    };
    return {
      steps: shop.steps(3), place, goL: s.pay === 'p1' ? t.pay : t.send,
      pays: [u.org ? 'p0' : 'p3', 'p1'].map(k => ({
        l: t[k], s: k === 'p1' && !SET.qpay ? t.later : t[k + 's'], no: k === 'p1' && !SET.qpay, icon: { p0: 'invoice', p1: 'qr', p3: 'bank' }[k],
        on: s.pay === k, cl: s.pay === k ? 'is-on' : '', pick: () => shop.setState({ pay: k }),
      })),
      payDoc: s.pay === 'p0', payQr: s.pay === 'p1', later: s.pay !== 'p1', next: t.pn.map((l, i) => ({ l, n: i + 1 })),
      inv: {
        no: t.noAfter, at: today, buyer: u.org ? u.company : u.name, reg: u.reg, hasReg: u.org,
        lines: picked.map(x => shop.line(x)), fee: SET.deliveryFee ? money(SET.deliveryFee) : '', total: money(bill.total),
      },
    };
  },
});
