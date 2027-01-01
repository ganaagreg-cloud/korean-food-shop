// Values for the "order" piece in parts.js, used by the order page and the track page.
function orderView(shop, o) {
  const t = shop.t, s = shop.state, qpay = o.pay === 'p1', waiting = !qpay && o.stage === 1;
  const lines = o.lines.map(x => shop.line(x));
  const kilos = o.lines.reduce((n, x) => n + x.g * x.q, 0) / 1000;
  let head = t.doneI, sub = o.pay === 'p0' ? t.doneIS : t.doneB;
  if (o.stage < 0) [head, sub] = [t.canT, t.canS];
  else if (qpay) [head, sub] = [t.doneT, t.doneS];
  else if (o.stage > 1) [head, sub] = [t.doneP, o.stage > 2 ? t.doneS : t.donePS];

  const rows = [
    [t.no, o.no], ...(o.org && !o.open ? [[t.company, o.f.company], [t.reg, o.f.reg]] : []),
    [o.org ? t.contactP : t.name, o.f.name], [t.phone, o.f.phone], [t.where, o.f.dist && o.f.dist + ', ' + o.f.addr],
    [t.date, o.open ? '' : o.f.date ? shortDay(o.f.date) : t.asap], [t.items, lines.map(x => x.name + ' × ' + x.q).join(', ')],
    [t.tw, kilos.toFixed(1) + (s.lang === 'mn' ? ' кг' : ' kg')], [t.note, o.open ? '' : o.f.note || '–'],
  ].filter(r => r[1]).map(([k, v]) => ({ k, v }));

  const copy = async (cp, text) => {
    try { await navigator.clipboard.writeText(text); } catch {
      const a = document.createElement('textarea'); // older browsers, or a page without https
      a.value = text; a.style.cssText = 'position:fixed;opacity:0';
      document.body.append(a); a.select();
      const ok = document.execCommand('copy');
      a.remove();
      if (!ok) return;
    }
    shop.setState({ cp });
    setTimeout(() => shop.setState({ cp: '' }), 2000);
  };

  return {
    steps: shop.steps(4),
    copyNo: () => copy('no', o.no), cpL: s.cp === 'no' ? t.cpd : t.cp, cpLi: s.cp === 'no' ? 'check' : 'copy',
    copyAmt: () => copy('amt', String(o.total)), cpA: s.cp === 'amt' ? t.cpd : t.cp, cpAi: s.cp === 'amt' ? 'check' : 'copy',
    inv: { no: o.no, at: o.at, buyer: o.org ? o.f.company : o.f.name, reg: o.f.reg, hasReg: o.org, lines, fee: o.fee ? money(o.fee) : '', total: money(o.total) },
    ord: {
      no: o.no, ok: o.stage > 0, total: money(o.total), pay: t[o.pay], head, sub, rows, wait: waiting,
      isInv: o.pay === 'p0' && o.stage > 0 && !o.open,
      shipT: o.stage < 0 ? t.s2 : o.stage >= (qpay ? 2 : 3) ? t.ship : t.shipW,
      stages: (qpay ? t.st : t.si).map((l, i) => {
        const done = i < o.stage || (i === o.stage && !waiting), now = i === o.stage;
        return { l, n: i + 1, done, todo: !done, cl: i < o.stage ? 'y' : now ? (waiting ? 'c' : 'd') : '', cur: now ? 'step' : 'false', c: i <= o.stage ? COLOR.on : COLOR.off, w: now ? 600 : 400 };
      }),
    },
  };
}
