page({
  name: 'delivery',
  title: t => t.dpT,
  vals: (shop, t) => ({
    parts: [
      { h: t.dl, icon: 'truck', p: [t.dl1], k: t.dlF, v: t.feeV },
      { h: t.pm, icon: 'invoice', p: [t.pm1, t.pm2], k: t.bank, v: t.bankb },
      { h: t.rt, icon: 'bag', p: [t.rt1], k: t.rtF, v: t.retV },
    ],
  }),
});
