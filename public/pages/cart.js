page({
  name: 'cart',
  title: t => t.basket,
  vals: (shop, t, s) => {
    const all = shop.picked.length === s.cart.length;
    return {
      steps: shop.steps(1), allOn: all,
      tickAll: () => shop.setState({ cart: s.cart.map(x => ({ ...x, on: !all })) }),
      delSel: () => { if (shop.picked.length) shop.drop(x => !x.on); },
    };
  },
});
