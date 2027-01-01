page({
  name: 'delivery',
  title: t => t.dpT,
  vals: (shop, t) => ({
    parts: [
      { h: t.dl, p: [t.dl1], k: t.dlF, v: t.feeV },
      { h: t.pm, p: [t.pm1, t.pm2], k: t.bank, v: t.bankb },
      { h: t.rt, p: [t.rt1], k: t.rtF, v: t.retV },
    ],
  }),
});
