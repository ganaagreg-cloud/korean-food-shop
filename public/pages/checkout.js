// Where to deliver. What is typed here is held until the order is sent from the payment page.
const draft = { ...EMPTY_DRAFT, ...hold('draft') };

page({
  name: 'checkout',
  needs: 'user',
  title: t => t.s2,
  state: { f: draft, err: hold('draftErr') || {} },
  start: shop => { hold('draftErr', {}); if (!shop.picked.length) shop.leave('cart'); },
  vals: (shop, t, s) => {
    const days = [1, 2, 3, 4].map(i => new Date(Date.now() + i * 864e5 + 288e5).toISOString().slice(0, 10));
    hold('draft', s.f);
    return {
      steps: shop.steps(2), me: shop.me,
      fields: [
        shop.field('dist', { opts: [{ v: '', l: t.choose }, ...DISTRICTS.map(v => ({ v, l: v }))] }),
        shop.field('date', { opts: [{ v: '', l: t.asap }, ...days.map(v => ({ v, l: shortDay(v) }))] }),
        shop.field('addr', { ac: 'street-address', span: '1 / -1' }), shop.field('note', { label: `${t.note} (${t.opt})`, span: '1 / -1' }),
      ],
      agree: s.f.agree, agreeErr: s.err.agree ? t.eAgree : '',
      setAgree: () => shop.setState({ f: { ...s.f, agree: !s.f.agree }, err: { ...s.err, agree: undefined } }),
      toPay: () => {
        const e = {};
        for (const k of ['dist', 'addr']) if (!s.f[k].trim()) e[k] = 'eReq';
        if (!s.f.agree) e.agree = 'eAgree';
        if (shop.fine(e)) location.href = 'payment';
      },
    };
  },
});
