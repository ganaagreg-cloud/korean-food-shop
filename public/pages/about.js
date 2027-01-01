page({
  name: 'about',
  title: t => t.about,
  vals: (shop, t) => ({
    ...shop.aboutTop(t.abA, t.abB, t.h1a + ' ' + t.h1b + '.'),
    way: t.way.map(([h, s], i) => ({ h, s, n: i + 1, img: ['images/soup-bowl.webp', 'images/ribs-pack.webp', 'images/ribs-dish.jpg'][i] })),
    safe: t.safe.map(([h, s], i) => ({ h, s, icon: ['check', 'calendar', 'invoice'][i] })),
  }),
});
