page({
  name: 'home',
  title: t => t.h1a + ' ' + t.h1b,
  state: { slide: 0 },
  vals: (shop, t, s) => {
    const scroll = by => () => document.getElementById('rail')?.scrollBy({ left: by, behavior: 'smooth' });
    return {
      sl1: s.slide ? '' : 'is-on', sl2: s.slide ? 'is-on' : '', o1: !s.slide, o2: !!s.slide,
      h1a: s.slide ? t.h2a : t.h1a, h1b: s.slide ? t.h2b : t.h1b, h1S: s.slide ? t.h2s : t.heroS,
      d1: () => shop.setState({ slide: 0 }), d2: () => shop.setState({ slide: 1 }),
      railL: scroll(-280), railR: scroll(280),
    };
  },
});
