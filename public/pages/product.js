// product?id=soup
const item = P.find(p => p.id === new URLSearchParams(location.search).get('id'));
if (!item) location.replace('products');
else page({
  name: 'product',
  title: (t, shop) => item[shop.state.lang][0],
  state: { qty: 1, photo: 'pack', open: 0 },
  vals: (shop, t, s) => {
    const cur = shop.product(item), set = qty => shop.setState({ qty: Math.max(1, Math.min(999, qty)) });
    const price = SET.prices[item.id];
    return {
      cur, others: P.filter(p => p !== item).map(p => shop.product(p)),
      phP: s.photo === 'pack' ? 'is-on' : '', phD: s.photo === 'dish' ? 'is-on' : '',
      flip: () => shop.setState({ photo: s.photo === 'pack' ? 'dish' : 'pack' }),
      photos: [['pack', t.packT], ['dish', t.dishT]].map(([k, l]) => ({ l, src: item[k], on: s.photo === k, cl: s.photo === k ? 'is-on' : '', pick: () => shop.setState({ photo: k }) })),
      // `p` is what the − number + piece works on: here the amount to add, not the basket.
      p: { q: s.qty, rc: roll(s.qty), idP: '', inc: () => set(s.qty + 1), dec: () => set(s.qty - 1), put: e => set(countOf(e)) },
      curSum: money(price == null ? null : price * s.qty),
      add: () => { shop.add(item.id, s.qty); shop.openCart(); },
      buy: () => {
        shop.setState({ cart: [...s.cart.filter(x => x.id !== item.id).map(x => ({ ...x, on: false })), { id: item.id, q: s.qty, on: true }] });
        shop.order();
      },
      faq: [
        [t.ingr, cur.ingr], [t.cook, [t.c1, t.c2, t.c3].join('. ') + '. ' + t.warn], [t.nut, ''],
        [t.store, t.storeV + '. ' + t.shelf + ': ' + t.shelfV + '.'], [t.maker, t.makerV],
      ].map(([h, text], i) => ({
        h, s: text, txt: !!text, nut: !text, id: 'faq' + i, on: s.open === i, cl: s.open === i ? 'is-on' : '',
        pick: () => shop.setState({ open: s.open === i ? -1 : i }),
      })),
    };
  },
});
