page({
  name: 'signin',
  title: t => t.aIn,
  state: { f: { lm: '', lp: '' } },
  start: shop => { if (shop.state.user) shop.leave(shop.next); },
  vals: (shop, t, s) => ({
    ask: shop.next !== 'account', upHref: 'signup' + location.search,
    fields: [
      shop.field('lm', { type: 'email', mode: 'email', ac: 'username', label: t.mail, span: '1 / -1' }),
      shop.field('lp', { type: 'password', ac: 'current-password', label: t.pw, span: '1 / -1' }),
    ],
    signIn: e => { e.preventDefault(); shop.send(() => api('signin', { email: s.f.lm, password: s.f.lp }), x => shop.entered(x)); },
  }),
});
