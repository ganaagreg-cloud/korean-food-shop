// order?no=KA-270101-001, only for the buyer who placed it
const no = new URLSearchParams(location.search).get('no');

page({
  name: 'order',
  needs: 'user',
  title: t => t.no + (no ? ' ' + no : ''),
  vals: (shop, t, s) => {
    const o = s.orders.find(x => x.no === no);
    return { found: !!o, none: !o, backHref: 'account', backL: t.myO, ...(o && orderView(shop, o)) };
  },
});
