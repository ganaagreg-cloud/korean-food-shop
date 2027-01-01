page({
  name: 'about',
  title: t => t.about,
  vals: (shop, t) => ({
    ...shop.aboutTop(t.abA, t.abB, t.h1a + ' ' + t.h1b + '.', 'table'),
    way: t.way.map(([h, s], i) => ({ h, s, n: i + 1, img: ['images/kitchen-staff.webp', 'images/packs-lineup.jpg', 'images/ribs-dish.jpg'][i] })),
    kitchen: t.kitc.map((l, i) => ({ l, img: ['images/kitchen-cook.webp', 'images/kitchen-pack.webp', 'images/kitchen-steril.webp'][i] })),
    safe: t.safe.map(([h, s]) => ({ h, s })),
  }),
});
