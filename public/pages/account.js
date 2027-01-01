page({
  name: 'account',
  needs: 'user',
  title: t => t.acc,
  vals: (shop, t, s) => ({
    me: shop.me, signOut: () => shop.signOut(), noOrd: !s.orders.length,
    orders: s.orders.map(o => ({
      no: o.no, at: o.at, total: money(o.total), href: 'order?no=' + o.no,
      st: o.stage < 0 ? t.canT : (o.pay === 'p1' ? t.st : t.si)[o.stage], cl: o.pay !== 'p1' && o.stage === 1 ? 'wt' : '',
    })),
  }),
});
