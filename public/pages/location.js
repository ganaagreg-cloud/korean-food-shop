// Address, hours, phone and email come from server/settings.js.
page({
  name: 'location',
  title: t => t.loT,
  vals: (shop, t) => ({
    ...shop.aboutTop(t.loA, t.loB, t.loP),
    rows: [[t.adr, t.adrV], [t.con, t.contact], [t.hrs, t.hrsV], [t.sup, t.supV]].map(([k, v]) => ({ k, v })),
  }),
});
