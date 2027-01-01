// Step 1 is an ordinary sign-up. Step 2 asks who is buying, and a company adds its details.
// People who come from Google have a name and email already, so they get one short page (viaG) instead.
// Nothing is saved until step 2 is done. The browser's Back button goes from step 2 to step 1.
const FIRST = ['name', 'phone', 'email', 'pw'];
let refused = null; // what the server did not accept on step 1
history.replaceState({ step: 1 }, '');
const phoneOk = v => /^\d{8}$/.test(v.replace(/\D/g, '').replace(/^976(?=\d{8}$)/, ''));

page({
  name: 'signup',
  title: t => t.aUp,
  state: { step: 1, viaG: new URLSearchParams(location.search).has('google'), org: null, f: { name: '', phone: '', email: '', pw: '', company: '', reg: '' } },
  start: shop => {
    const { user, newcomer: n, f } = shop.state;
    if (user) return shop.leave(shop.next);
    if (!shop.state.viaG) return;
    if (!n) return shop.leave('signin?google=failed&next=' + encodeURIComponent(shop.next)); // waited over an hour
    shop.setState({ f: { ...f, name: n.name } });
  },
  vals: (shop, t, s) => {
    const f = s.f;
    const check = () => {
      const e = {};
      if (!f.name.trim()) e.name = 'eReq';
      if (!phoneOk(f.phone)) e.phone = 'ePhone';
      if (!f.email.trim()) e.email = 'eReq'; else if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) e.email = 'eMail';
      if (f.pw.length < 8) e.pw = 'ePw';
      return shop.fine(e);
    };
    const onward = () => {
      if (!check()) return;
      history.pushState({ step: 2 }, '');
      shop.setState({ step: 2, msg: '' });
      scrollTo(0, 0);
      shop.focus('who');
    };
    const companyErrors = () => ({
      ...(s.org && !f.company.trim() && { company: 'eReq' }), ...(s.org && !/^\d{7}$/.test(f.reg.trim()) && { reg: 'eReg' }),
    });
    const finishG = () => {
      const e = { ...(!f.name.trim() && { name: 'eReq' }), ...(!phoneOk(f.phone) && { phone: 'ePhone' }), ...companyErrors() };
      if (!shop.fine(e)) return;
      if (s.org === null) return shop.setState({ msg: 'eWho' });
      shop.send(
        () => api('signup', { google: true, org: s.org, company: f.company, reg: f.reg, name: f.name, phone: f.phone }),
        x => shop.entered(x),
        e => {
          if (e.error === 'google' || e.fields?.email) shop.leave(`signin?google=${e.fields ? 'taken' : 'failed'}&next=` + encodeURIComponent(shop.next));
          else if (e.fields) shop.fine(e.fields);
        });
    };
    const finish = () => {
      if (s.org === null) return shop.setState({ msg: 'eWho' });
      const e = companyErrors();
      if (!shop.fine(e)) return;
      shop.send(
        () => api('signup', { org: s.org, company: f.company, reg: f.reg, name: f.name, phone: f.phone, email: f.email, password: f.pw }),
        x => shop.entered(x),
        e => {
          if (!e.fields) return;
          // For example an email that already has an account: that field is on step 1.
          if (FIRST.some(k => e.fields[k])) { refused = e.fields; history.back(); } else shop.fine(e.fields);
        });
    };
    return {
      viaG: s.viaG, steps: !s.viaG, gMail: s.newcomer?.email, finishG: e => { e.preventDefault(); finishG(); },
      firstG: [[shop.field('name', { ac: 'name' }), shop.field('phone', { type: 'tel', mode: 'tel', ac: 'tel' })]],
      otherHref: 'signup?next=' + encodeURIComponent(shop.next),
      one: !s.viaG && s.step === 1, two: !s.viaG && s.step === 2, ask: shop.next !== 'account', askNo: shop.next === 'account',
      stepL: t.stepN.replace('#', s.step), bar: s.step === 1 ? '50%' : '100%',
      inHref: 'signin?next=' + encodeURIComponent(shop.next),
      fields: !s.viaG && s.step === 1 ? [
        shop.field('name', { ac: 'name' }), shop.field('phone', { type: 'tel', mode: 'tel', ac: 'tel' }),
        shop.field('email', { type: 'email', mode: 'email', ac: 'email', label: t.mail }), shop.field('pw', { type: 'password', ac: 'new-password', label: t.pwN }),
      ] : [shop.field('company', { ac: 'organization' }), shop.field('reg', { mode: 'numeric' })],
      kinds: [[true, t.kOrg, t.kOrgS, 'company'], [false, t.kMe, t.kMeS, 'person']].map(([v, l, d, icon]) => ({
        l, s: d, icon, on: s.org === v, cl: s.org === v ? 'is-on' : '', pick: () => shop.setState({ org: v, err: {}, msg: '' }),
      })),
      org: s.org === true,
      onward: e => { e.preventDefault(); onward(); }, finish: e => { e.preventDefault(); finish(); }, back: () => history.back(),
    };
  },
});

addEventListener('popstate', e => {
  // After a reload the first step is empty, so step 2 can't be opened with Forward.
  shop.setState({ step: e.state?.step === 2 && shop.state.f.pw ? 2 : 1, msg: '' });
  scrollTo(0, 0);
  shop.fine(refused || {});
  refused = null;
});
