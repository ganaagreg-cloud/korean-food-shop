page({
  name: 'guide',
  title: t => t.cook,
  vals: (shop, t) => ({ cook: [t.c1, t.c2, t.c3].map((l, i) => ({ l, n: i + 1 })) }),
});
