page({
  name: 'cart',
  title: t => t.basket,
  start: shop => shop.watchBar('go'),
  vals: (shop, t, s) => {
    const all = shop.picked.length === s.cart.length;
    return {
      steps: shop.steps(1), allOn: all,
      barV: money(shop.bill(shop.picked).total), barL: t.order, barGo: () => shop.order(), barNo: !shop.picked.length,
      tickAll: () => shop.setState({ cart: s.cart.map(x => ({ ...x, on: !all })) }),
      delSel: () => { if (shop.picked.length) shop.drop(x => !x.on); },
    };
  },
});
