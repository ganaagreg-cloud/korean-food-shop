page({
  name: 'company',
  title: t => t.cA + ' ' + t.cB,
  vals: (shop, t, s) => ({ how: [t.o1, t.o2, t.o3, t.o4].map((l, i) => ({ l, n: i + 1 })), out: !s.inn, inn: s.inn }),
});
