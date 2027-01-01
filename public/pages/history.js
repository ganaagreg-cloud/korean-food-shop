// The events are `hist` in texts.js: date, company, title, text. Saebich's dates are from its own website,
// http://en.saebichfood.com/myboard/history. K-AMT's [dates] are still to come from the client.
page({
  name: 'history',
  title: t => t.hiT,
  vals: (shop, t) => ({
    ...shop.aboutTop(t.hiA, t.hiB, t.hiP),
    story: t.hist.map(([date, who, h, s]) => {
      const [year, month] = date.startsWith('[') ? [date, ''] : date.split('.');
      return { year, month, who, h, s, cl: who === 'K-AMT' ? 'us' : '' };
    }),
  }),
});
