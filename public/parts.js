// Pieces that more than one page uses. Change the header or footer here and every page follows.
const ICONS = {
  arrow: '<path d="M4 12h15M13 6l6 6-6 6"/>',
  left: '<path d="M14.5 6l-6 6 6 6"/>',
  right: '<path d="M9.5 6l6 6-6 6"/>',
  up: '<path d="M6 14.5l6-6 6 6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  copy: '<path d="M9 9h10.5v10.500H9zM15 9V4.500H4.500V15H9"/>',
  eye: '<path d="M2.800 12C5 8 8.300 6 12 6s7 2 9.200 6c-2.200 4-5.500 6-9.200 6s-7-2-9.200-6z"/><circle cx="12" cy="12" r="2.800"/>',
  eyeoff: '<path d="M2.800 12C5 8 8.300 6 12 6s7 2 9.200 6c-2.200 4-5.500 6-9.200 6s-7-2-9.200-6zM4.500 19.500l15-15"/><circle cx="12" cy="12" r="2.800"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  down: '<path d="M6 9.5l6 6 6-6"/>',
  truck: '<path d="M3 6.500h11v10H3zM14 10h3.800l3.200 3.300v3.200h-7"/><circle cx="7.500" cy="17.500" r="1.900" fill="#fff"/><circle cx="17.300" cy="17.500" r="1.900" fill="#fff"/>',
  phone: '<path d="M7.500 4l2.300 4.200-1.900 1.700c1 2.600 3.100 4.700 5.800 5.800l1.700-1.900 4.200 2.300c0 2.200-1.600 3.900-3.700 3.900C10 20 4 14 4 7.700 4 5.600 5.500 4 7.500 4z"/>',
  pin: '<path d="M12 20.500c4-4.200 6.300-7.400 6.300-10.300a6.300 6.300 0 0 0-12.600 0c0 2.900 2.300 6.100 6.300 10.300z"/><circle cx="12" cy="10.200" r="2.300"/>',
  clock: '<circle cx="12" cy="12" r="8"/><path d="M12 7.500V12l3 2"/>',
  bowl: '<path d="M3.5 11.500h17c0 4-2.600 6.700-5.500 7.800v1.200H9v-1.200c-2.900-1.100-5.500-3.800-5.500-7.800zM10 8.500L19.500 3M13 8.500l7.500-3"/>',
  menu: '<path d="M4 8h16M4 16h16"/>',
  bin: '<path d="M5 7h14M10 7V4.5h4V7M7 7l.8 12.5h8.4L17 7M10.5 10.5v5.5M13.5 10.5v5.5"/>',
  bag: '<path d="M5 8h14l-1 12.5H6L5 8z"/><path d="M8.5 10.5V7a3.5 3.5 0 0 1 7 0v3.5"/>',
  person: '<circle cx="12" cy="8.2" r="3.7"/><path d="M4.8 20c0-3.9 3.2-6.5 7.2-6.5s7.2 2.6 7.2 6.5"/>',
  people: '<circle cx="9" cy="8.5" r="3"/><path d="M3.5 19c0-3.3 2.4-5.5 5.5-5.5s5.5 2.2 5.5 5.5"/><circle cx="16.5" cy="9.5" r="2.3"/><path d="M17 14c2.2 0 3.8 1.7 3.8 4.2"/>',
  company: '<path d="M5 20.5V4h9v16.5M14 9.5h5v11M3 20.5h18M8 7.5h3M8 11h3M8 14.500h3M16.500 13v0M16.500 16.500v0"/>',
  pot: '<path d="M4.5 11h15v5.5a3 3 0 0 1-3 3h-9a3 3 0 0 1-3-3V11zM2.5 12.5h2M19.5 12.5h2M9 8c-1-1.2 1-2 0-3.5M12.5 8c-1-1.2 1-2 0-3.5M16 8c-1-1.2 1-2 0-3.5"/>',
  calendar: '<path d="M4.5 6.5h15v13h-15zM4.5 10.5h15M8.5 4v4M15.5 4v4M9 15l2 2 4-4"/>',
  invoice: '<path d="M6 3.5h8.5L18.5 7.5V20.5H6zM14 3.5V8h4.5M9 12h6.5M9 15.5h6.5"/>',
  bank: '<path d="M4 9.5L12 5l8 4.5zM6.5 12v5M10.2 12v5M13.8 12v5M17.5 12v5M4.5 19.5h15"/>',
  qr: '<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2M20 14v2h-2v4M14 20h1.5M20 20v0"/>',
};

const PARTS = {
  // Around every page. <sc-part name="page"> is the page's own <template id="page">.
  shell: `
<div lang="{{htmlLang}}" class="{{ko}}">
<header class="hd"><div class="w">
<a class="logo" href="./"><img src="images/logo.webp" width="107" height="96" alt="K-AMT K-Food, {{t.home}}"></a>
<div class="tl2"><a class="ha tk" href="track"><sc-icon name="truck" size="22"></sc-icon>{{t.track}}</a><a class="ha ac2" href="{{acHref}}"><sc-icon name="person" size="22"></sc-icon>{{acL}}</a>
<div class="lg" role="group" aria-label="{{t.lang}}"><sc-for list="{{langs}}" as="l"><button onClick="{{l.pick}}" aria-pressed="{{l.on}}">{{l.l}}</button></sc-for></div></div>
<div class="br"><button id="nav-b" class="mb" onClick="{{openNav}}"><sc-icon name="menu" size="22"></sc-icon>{{t.menu}}</button>
<nav class="nv" aria-label="{{t.menu}}"><sc-for list="{{links}}" as="l"><div class="ni"><a class="na {{l.cl}}" aria-current="{{l.cur}}" href="{{l.href}}"><sc-icon name="{{l.icon}}" size="21"></sc-icon>{{l.l}}<sc-if value="{{l.more}}"><sc-icon name="down" size="16"></sc-icon></sc-if></a>
<sc-if value="{{l.more}}"><div class="mg"><div class="w"><sc-for list="{{products}}" as="p"><a href="{{p.href}}"><img src="{{p.card}}" alt="" loading="lazy"><strong>{{p.name}}</strong><span>{{p.g}}, {{t.servesV}}</span></a></sc-for></div></div></sc-if></div></sc-for></nav>
<button id="cart-b" class="cb" onClick="{{openCart}}" aria-label="{{t.basket}}: {{count}}"><sc-icon name="bag" size="22"></sc-icon>{{t.basket}}<b>{{count}}</b></button></div>
</div></header>

<main><sc-if value="{{ready}}"><sc-part name="page"></sc-part></sc-if><sc-if value="{{stuck}}"><div class="w"><p role="alert" class="msg" style="padding: 64px 0; text-align: center">{{t.eNet}}</p></div></sc-if></main>

<footer><div class="w ft"><div><a class="logo" href="./"><img src="images/logo.webp" width="89" height="80" alt="K-AMT K-Food, {{t.home}}"></a><p class="tg">{{t.abA}} {{t.abB}}</p></div>
<nav aria-label="{{t.fShop}}"><h2>{{t.fShop}}</h2><sc-for list="{{links}}" as="l"><a class="nl" href="{{l.href}}">{{l.l}}</a></sc-for></nav>
<nav aria-label="{{t.fHelp}}"><h2>{{t.fHelp}}</h2><sc-for list="{{help}}" as="l"><a class="nl" href="{{l.href}}">{{l.l}}</a></sc-for><a class="nl" href="{{acHref}}">{{acL}}</a></nav>
<div><h2>{{t.hp}}</h2><p class="fi"><sc-icon name="phone" size="20"></sc-icon><span>{{t.contact}}</span></p><p class="fi"><sc-icon name="pin" size="20"></sc-icon><span>{{t.adrV}}</span></p><p class="fi"><sc-icon name="clock" size="20"></sc-icon><span>{{t.hrsV}}</span></p></div></div></footer>

<sc-if value="{{far}}"><button class="up" onClick="{{top}}" aria-label="{{t.upT}}"><sc-icon name="up" size="22"></sc-icon></button></sc-if>
<div role="status"><sc-if value="{{toast}}"><div class="toast"><sc-icon name="check" size="20"></sc-icon><span>{{t.added}}</span><button onClick="{{openCart}}">{{t.view}}</button></div></sc-if><sc-if value="{{canUndo}}"><div class="toast u"><sc-icon name="bin" size="20"></sc-icon><span>{{t.gone}}</span><button onClick="{{undo}}">{{t.undo}}</button></div></sc-if></div>

<sc-if value="{{nav}}"><div><button class="sc" tabindex="-1" aria-label="{{t.close}}" onClick="{{shut}}"></button><div class="sd" role="dialog" aria-modal="true" aria-label="{{t.menu}}" style="padding: 18px 24px"><div style="display: flex; justify-content: space-between; align-items: center"><div class="lg" role="group" aria-label="{{t.lang}}"><sc-for list="{{langs}}" as="l"><button onClick="{{l.pick}}" aria-pressed="{{l.on}}">{{l.l}}</button></sc-for></div><button id="nav-x" class="ic" onClick="{{shut}}" aria-label="{{t.close}}"><sc-icon name="close"></sc-icon></button></div>
<nav class="mn"><sc-for list="{{links}}" as="l"><a href="{{l.href}}" aria-current="{{l.cur}}"><sc-icon name="{{l.icon}}" size="24"></sc-icon>{{l.l}}</a></sc-for></nav><nav class="mn m2"><sc-for list="{{help}}" as="l"><a href="{{l.href}}" aria-current="{{l.cur}}"><sc-icon name="{{l.icon}}" size="22"></sc-icon>{{l.l}}</a></sc-for><a href="{{acHref}}"><sc-icon name="person" size="22"></sc-icon>{{acL}}</a></nav></div></div></sc-if>

<sc-if value="{{drawer}}"><div><button class="sc" tabindex="-1" aria-label="{{t.close}}" onClick="{{shut}}"></button><div class="sd" role="dialog" aria-modal="true" aria-label="{{t.basket}}"><div style="display: flex; justify-content: space-between; align-items: center; padding: 18px 16px 14px 24px; border-bottom: 1px solid #E4E2E0"><h2 style="font-size: 27px">{{t.basket}} <span class="mute">{{count}}</span></h2><button id="cart-x" class="ic" onClick="{{shut}}" aria-label="{{t.close}}"><sc-icon name="close"></sc-icon></button></div>
<div style="flex: 1; overflow: auto; padding: 0 24px"><sc-if value="{{noCart}}"><sc-part name="empty"></sc-part></sc-if>
<sc-for list="{{lines}}" as="p"><div class="sl"><img class="im" src="{{p.pack}}" alt=""><div><div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 8px"><div><strong style="font-weight: 600; line-height: 1.3; display: block">{{p.name}}</strong><span class="mute" style="font-size: 15px">{{p.g}}</span></div><button class="ic" style="margin: -8px -10px 0 0; flex: none" onClick="{{p.del}}" aria-label="{{t.del}}: {{p.name}}"><sc-icon name="bin" size="20"></sc-icon></button></div><div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 8px; margin-top: 8px"><div class="st"><sc-part name="count"></sc-part></div><strong class="num" style="font-weight: 600">{{p.sum}}</strong></div></div></div></sc-for></div>
<sc-if value="{{hasCart}}"><div style="padding: 18px 24px 22px; border-top: 1px solid #E4E2E0"><sc-part name="sums"></sc-part><button class="bt k wide" onClick="{{order}}" disabled="{{cannot}}">{{t.order}}<sc-icon name="arrow" size="20"></sc-icon></button><p class="nt">{{t.notNow}}</p><a class="tx" style="width: 100%; justify-content: center" href="cart">{{t.view}}</a></div></sc-if></div></div></sc-if>
</div>`,

  // One product in a list. Needs p.
  card: `<article class="cd"><a class="tl" href="{{p.href}}" aria-label="{{p.name}}"><img src="{{p.card}}" alt=""></a><div class="ci"><a class="nm" href="{{p.href}}">{{p.name}}</a><p class="kr">{{p.sub}}, {{p.g}}, {{t.servesV}}</p><div class="cy"><strong class="num {{p.pcl}}">{{p.price}}</strong><sc-if value="{{p.none}}"><button class="bt k" onClick="{{p.addC}}" aria-label="{{t.add}}: {{p.name}}"><sc-icon name="bag" size="19"></sc-icon>{{t.addS}}</button></sc-if><sc-if value="{{p.has}}"><div class="st f"><sc-part name="count"></sc-part></div></sc-if></div></div></article>`,

  // Phones only: total and button at the bottom. Needs barV, barL, barGo, barNo and shop.watchBar().
  bar: `<sc-if value="{{bar}}"><div class="bb"><div><span class="mute">{{t.total}}</span><strong class="num">{{barV}}</strong></div><button class="bt k" onClick="{{barGo}}" disabled="{{barNo}}">{{barL}}</button></div></sc-if>`,

  // − number +. Needs p.
  count: `<button onClick="{{p.dec}}" aria-label="{{t.qty}} −1"><sc-icon name="minus" size="18"></sc-icon></button><input class="{{p.rc}}" type="text" inputmode="numeric" value="{{p.q}}" onChange="{{p.put}}" aria-label="{{t.qty}}"><button id="{{p.idP}}" onClick="{{p.inc}}" aria-label="{{t.qty}} +1"><sc-icon name="plus" size="18"></sc-icon></button>`,

  empty: `<div style="text-align: center; padding: 64px 0"><span class="eb"><sc-icon name="bag" size="34"></sc-icon></span><h2 style="font-size: 22px">{{t.empty}}</h2><p class="mute" style="margin: 8px 0 24px">{{t.emptyS}}</p><a class="bt k" href="products">{{t.all}}</a></div>`,

  // Basket, delivery, payment, confirmed. Needs steps.
  steps: `<ol class="sts"><sc-for list="{{steps}}" as="s"><li class="{{s.cl}}" aria-current="{{s.cur}}"><b><sc-if value="{{s.done}}"><sc-icon name="check" size="16"></sc-icon></sc-if><sc-if value="{{s.todo}}">{{s.n}}</sc-if></b><span>{{s.l}}</span></li></sc-for></ol>`,

  sums: `<div style="display: flex; justify-content: space-between; gap: 12px"><span class="mute">{{t.sub}}</span><span class="num">{{subt}}</span></div><div style="display: flex; justify-content: space-between; gap: 12px; padding: 6px 0 12px"><span class="mute">{{t.fee}}</span><span>{{t.feeV}}</span></div><div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: baseline; gap: 0 12px; padding: 14px 0 18px; border-top: 1px solid #DAD7D4"><strong style="font-weight: 600">{{t.total}}</strong><strong class="num {{trc}}" style="font-size: 30px; font-weight: 700; color: #1C1A19">{{total}}</strong></div>`,

  // What is being ordered, beside the delivery and payment pages.
  picked: `<h2 style="font-size: 20px; margin-bottom: 8px">{{t.yours}}</h2><div style="padding-bottom: 18px"><sc-for list="{{picked}}" as="p"><div style="display: grid; grid-template-columns: 56px minmax(0, 1fr) auto; gap: 14px; align-items: center; padding: 8px 0"><img src="{{p.pack}}" alt="" style="width: 56px; height: 56px; object-fit: contain; background: #FFFFFF; border-radius: 10px; padding: 4px"><span style="line-height: 1.3">{{p.name}} <span class="mute num">× {{p.q}}</span></span><span class="num">{{p.sum}}</span></div></sc-for></div><sc-part name="sums"></sc-part>`,

  // Top of the three about pages: picture, title and tabs. Needs headA, headB, headP, topPic and tabs.
  aboutTop: `<section class="w ah"><h1>{{headA}} {{headB}}</h1><p>{{headP}}</p></section>
<nav class="at" aria-label="{{t.about}}"><div class="w"><sc-for list="{{tabs}}" as="l"><a href="{{l.href}}" aria-current="{{l.cur}}">{{l.l}}</a></sc-for></div></nav><sc-if value="{{topPic}}"><figure class="tb1"><img src="{{topPic}}" width="1919" height="911" alt=""><figcaption class="cap">{{t.phT}}</figcaption></figure></sc-if>`,

  // "Continue with Google" above an email form. Empty until the server has its Google keys.
  google: `<sc-if value="{{google}}"><div class="go"><a class="gb" href="{{goHref}}"><img src="images/google.svg" alt="" width="20" height="20">{{t.goo}}</a><p class="or">{{t.or}}</p></div></sc-if><sc-if value="{{inApp}}"><p class="ia">{{t.gApp}}</p></sc-if>`,

  // Company or individual. Needs kinds.
  kinds: `<div class="py" role="group" aria-labelledby="who"><sc-for list="{{kinds}}" as="x"><button type="button" class="{{x.cl}}" onClick="{{x.pick}}" disabled="{{x.no}}" aria-pressed="{{x.on}}"><span class="pi"><sc-icon name="{{x.icon}}"></sc-icon></span><span><strong>{{x.l}}</strong><small>{{x.s}}</small></span><span class="rd"></span></button></sc-for></div>`,

  // Form fields. Needs fields, made with shop.field().
  fields: `<div class="fm"><sc-for list="{{fields}}" as="x"><div style="grid-column: {{x.span}}"><label for="{{x.id}}">{{x.label}}</label><sc-if value="{{x.isIn}}"><div class="fw"><input id="{{x.id}}" type="{{x.type}}" inputmode="{{x.mode}}" autocomplete="{{x.ac}}" value="{{x.v}}" onChange="{{x.set}}" aria-invalid="{{x.bad}}"><sc-if value="{{x.eye}}"><button type="button" class="ic" onClick="{{x.look}}" aria-pressed="{{x.seen}}" aria-label="{{t.pwSee}}"><sc-icon name="{{x.eye}}" size="21"></sc-icon></button></sc-if></div></sc-if><sc-if value="{{x.isSel}}"><select id="{{x.id}}" options="{{x.opts}}" value="{{x.v}}" onChange="{{x.set}}" aria-invalid="{{x.bad}}"></select></sc-if><span role="alert" class="er">{{x.err}}</span></div></sc-for></div>`,

  // Needs inv.
  invoice: `<div class="iv"><div class="ih"><h3>{{t.inv}}</h3><dl><dt>{{t.noN}}</dt><dd>{{inv.no}}</dd><dt>{{t.atN}}</dt><dd>{{inv.at}}</dd></dl></div>
<div class="ip"><div><span class="mute">{{t.seller}}</span><strong>{{t.sellerV}}</strong></div><div><span class="mute">{{t.buyer}}</span><strong>{{inv.buyer}}</strong><sc-if value="{{inv.hasReg}}"><span>{{t.reg}}: {{inv.reg}}</span></sc-if></div></div>
<div class="tr h"><span>{{t.item}}</span><span>{{t.qtyS}}</span><span>{{t.total}}</span></div><sc-for list="{{inv.lines}}" as="p"><div class="tr"><span>{{p.name}}, {{p.g}}</span><span>{{p.q}}</span><span class="num">{{p.sum}}</span></div></sc-for>
<sc-if value="{{inv.fee}}"><div class="tr"><span>{{t.fee}}</span><span></span><span class="num">{{inv.fee}}</span></div></sc-if>
<div class="it"><span>{{t.total}}</span><strong class="num">{{inv.total}}</strong></div><p class="mute">{{t.bank}}: {{t.bankb}}. {{t.ref}}</p></div>`,

  // One saved order, for the order page and the track page. Needs the values from order-view.js.
  order: `<div class="w" style="max-width: 928px"><div class="hh" style="padding-bottom: 24px"><sc-if value="{{ord.ok}}"><sc-part name="steps"></sc-part></sc-if></div>
<div style="padding: 8px 0 44px"><h1 style="font-size: clamp(28px, 3.4vw, 42px)">{{ord.head}}</h1><p class="mute" style="font-size: 17px; margin: 12px 0 0; max-width: 34em">{{ord.sub}}</p><p style="margin-top: 16px; font-size: 18px">{{t.no}}: <strong class="num">{{ord.no}}</strong></p></div>
<sc-if value="{{ord.wait}}"><section class="rf" style="margin-bottom: 48px"><div class="rh"><h2>{{t.howPay}}</h2><span class="pl2 wt">{{t.si.1}}</span></div><dl><div><dt>{{t.bank}}</dt><dd>{{t.bankb}}</dd></div><div><dt>{{t.amt}}</dt><dd class="num">{{ord.total}}</dd><button class="bt" onClick="{{copyAmt}}" aria-live="polite"><sc-icon name="{{cpAi}}" size="18"></sc-icon>{{cpA}}</button></div><div class="no"><dt>{{t.refN}}</dt><dd class="num">{{ord.no}}</dd><button class="bt k" onClick="{{copyNo}}" aria-live="polite"><sc-icon name="{{cpLi}}" size="18"></sc-icon>{{cpL}}</button></div></dl><p>{{t.refS}} <span class="mute">{{t.chk}}</span></p></section></sc-if>
<sc-if value="{{ord.ok}}"><section style="padding-bottom: 44px"><h2 style="font-size: 25px; margin-bottom: 18px">{{t.status}}</h2><ol class="pr"><sc-for list="{{ord.stages}}" as="g"><li class="{{g.cl}}" aria-current="{{g.cur}}" style="color: {{g.c}}; font-weight: {{g.w}}"><b><sc-if value="{{g.done}}"><sc-icon name="check" size="20"></sc-icon></sc-if><sc-if value="{{g.todo}}">{{g.n}}</sc-if></b>{{g.l}}</li></sc-for></ol></section></sc-if>
<sc-if value="{{ord.isInv}}"><section style="padding-bottom: 32px"><sc-part name="invoice"></sc-part></section></sc-if>
<section class="box"><h2 style="font-size: 22px; margin-bottom: 12px">{{ord.shipT}}</h2><dl style="margin: 0"><sc-for list="{{ord.rows}}" as="r"><div style="display: grid; grid-template-columns: minmax(0, .65fr) minmax(0, 1fr); gap: 16px; padding: 11px 0; border-bottom: 1px solid #DAD7D4"><dt style="opacity: .82">{{r.k}}</dt><dd style="margin: 0; font-weight: 600; overflow-wrap: anywhere">{{r.v}}</dd></div></sc-for></dl><div style="display: flex; flex-wrap: wrap; justify-content: space-between; gap: 4px 12px; padding-top: 16px; font-size: 21px; font-weight: 600"><span>{{t.total}} ({{ord.pay}})</span><span style="white-space: nowrap">{{ord.total}}</span></div></section>
<div class="b2" style="display: flex; flex-wrap: wrap; gap: 12px; padding-top: 32px"><a class="bt" href="{{backHref}}">{{backL}}</a><a class="bt k" href="products">{{t.cont}}</a></div></div>`,
};
