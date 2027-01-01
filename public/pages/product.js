// product?id=soup
const item = P.find(p => p.id === new URLSearchParams(location.search).get('id'));
if (!item) location.replace('products');
else page({
  name: 'product',
  title: (t, shop) => item[shop.state.lang][0],
  state: { qty: 1, photo: 'dish' },
  start: shop => shop.watchBar('buy'),
  vals: (shop, t, s) => {
    const cur = shop.product(item), set = qty => shop.setState({ qty: Math.max(1, Math.min(999, qty)) });
    const price = SET.prices[item.id], curSum = price == null ? t.prS : money(price * s.qty);
    const add = () => { shop.add(item.id, s.qty); shop.openCart(); };
    const pics = [['dish', item.card, t.dishT], ['table', item.table, t.tabT], ['pack', item.pack, t.packT]].filter(x => x[1]);
    const turn = by => shop.setState({ photo: pics[(pics.findIndex(x => x[0] === s.photo) + by + pics.length) % pics.length][0] });
    return {
      cur, others: P.filter(p => p !== item).map(p => shop.product(p)),
      phP: s.photo === 'pack' ? 'is-on' : '', phD: s.photo === 'dish' ? 'is-on' : '', phT: s.photo === 'table' ? 'is-on' : '', table: item.table || '', many: item.table ? 'th3' : '',
      back: () => turn(-1), next: () => turn(1),
      photos: pics.map(([k, src, l]) => ({ l, src, on: s.photo === k, cl: s.photo === k ? 'is-on' : '', pick: () => shop.setState({ photo: k }) })),
      // `p` is what the − number + piece works on: here the amount to add, not the basket.
      p: { q: s.qty, rc: roll(s.qty), idP: '', inc: () => set(s.qty + 1), dec: () => set(s.qty - 1), put: e => set(countOf(e)) },
      curSum, add, barV: curSum, barL: t.addS, barGo: add, barNo: false,
      buy: () => {
        shop.setState({ cart: [...s.cart.filter(x => x.id !== item.id).map(x => ({ ...x, on: false })), { id: item.id, q: s.qty, on: true }] });
        shop.order();
      },
      cook: [t.c1, t.c2, t.c3].map((l, i) => ({ l, n: i + 1 })),
      ingr: cur.ingr.split(', '),
    };
  },
});
