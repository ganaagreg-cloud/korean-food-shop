page({
  name: 'signin',
  title: t => t.aIn,
  state: { why: new URLSearchParams(location.search).get('google'), f: { lm: '', lp: '' } },
  start: shop => { if (shop.state.user) shop.leave(shop.next); },
  vals: (shop, t, s) => ({
    gMsg: s.why === 'taken' ? t.eGoTaken : s.why ? t.eGoogle : '',
    ask: shop.next !== 'account', upHref: 'signup?next=' + encodeURIComponent(shop.next),
    fields: [
      shop.field('lm', { type: 'email', mode: 'email', ac: 'username', label: t.mail, span: '1 / -1' }),
      shop.field('lp', { type: 'password', ac: 'current-password', label: t.pw, span: '1 / -1' }),
    ],
    signIn: e => { e.preventDefault(); shop.send(() => api('signin', { email: s.f.lm, password: s.f.lp }), x => shop.entered(x),
      e => { shop.setState({ why: null }); if (e.error === 'wrong' && s.google) shop.setState({ msg: 'eGoPw' }); }); },
  }),
});
