// Anyone with the order number and its phone number can see the progress, without signing in.
page({
  name: 'track',
  title: t => t.trT,
  state: { f: { no: '', phone: '' }, shown: null, nf: false },
  vals: (shop, t, s) => ({
    asking: !s.shown, found: !!s.shown, nf: s.nf, backHref: 'track', backL: t.trT,
    fields: [
      shop.field('no', { span: '1 / -1' }), shop.field('phone', { type: 'tel', mode: 'tel', ac: 'tel', span: '1 / -1' }),
    ],
    find: e => {
      e.preventDefault();
      shop.setState({ nf: false });
      shop.send(() => api('track', s.f), x => { shop.setState({ shown: orderOf(x.order) }); scrollTo(0, 0); },
        e => { if (e.error === 'none') shop.setState({ nf: true, msg: '' }); });
    },
    ...(s.shown && orderView(shop, s.shown)),
  }),
});
