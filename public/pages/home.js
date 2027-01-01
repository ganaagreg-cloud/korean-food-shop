page({
  name: 'home',
  title: t => t.h1a + ' ' + t.h1b,
  vals: (shop, t, s) => ({ cook: [t.c1, t.c2, t.c3].map((l, i) => ({ l, n: i + 1 })), gr: s.lang === 'mn' ? 'г' : 'g' }),
});
