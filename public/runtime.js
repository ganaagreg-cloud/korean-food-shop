// Small page renderer: no libraries, no build step.
// It fills the <template id="shop-template"> in index.html with the values that
// Component.renderVals() in shop.js returns, and updates the page after setState().
//   {{name}}                          a value
//   <sc-if value="{{x}}">             shown only when x is true
//   <sc-for list="{{items}}" as="p">  repeated for each item
//   <sc-part name="card">             a shared piece from PARTS in parts.js
//   <sc-icon name="arrow" size="20">  a drawing from ICONS in parts.js
//   <select options="{{list}}">       fills a select from [{v: value, l: label}]
//   onClick / onChange / onSubmit     call a function from renderVals()
// The shop's pages keep their own template in <template id="page">; see shop.js.
(() => {
  const EVENTS = { onclick: 'click', onchange: 'change', onsubmit: 'submit' };

  const lookup = (path, scope) =>
    path.trim().split('.').reduce((v, key) => (v == null ? undefined : v[key]), scope);
  const single = text => /^\{\{(.+?)\}\}$/.exec(text);
  const fill = (text, scope) =>
    text.replace(/\{\{(.+?)\}\}/g, (_, path) => lookup(path, scope) ?? '');

  // React-style: text fields report every key press, selects and checkboxes report changes.
  const eventFor = (el, name) =>
    name === 'onchange' && el.localName === 'input' && el.type !== 'checkbox' ? 'input' : EVENTS[name];

  function listen(el, type) {
    el._types ??= new Set();
    if (el._types.has(type)) return;
    el._types.add(type);
    el.addEventListener(type, e => el._on?.[type]?.(e));
  }

  const made = {};
  const pieces = name => (made[name] ??= parse(PARTS[name] ?? missing(name)));
  const missing = name => { throw new Error(`No part named ${name}`); };
  function parse(html) {
    const t = document.createElement('template');
    t.innerHTML = html;
    return t.content;
  }
  const icon = (name, size) => parse(`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${size > 30 ? 1.3 : 1.6}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] ?? missing(name)}</svg>`);

  function build(node, scope, out) {
    if (node.nodeType === Node.TEXT_NODE) {
      out.append(fill(node.data, scope));
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return;

    if (node.localName === 'sc-if') {
      if (lookup(single(node.getAttribute('value'))[1], scope))
        node.childNodes.forEach(c => build(c, scope, out));
      return;
    }
    if (node.localName === 'sc-for') {
      const items = lookup(single(node.getAttribute('list'))[1], scope) || [];
      const as = node.getAttribute('as');
      items.forEach(item => node.childNodes.forEach(c => build(c, { ...scope, [as]: item }, out)));
      return;
    }
    if (node.localName === 'sc-part') {
      pieces(node.getAttribute('name')).childNodes.forEach(c => build(c, scope, out));
      return;
    }
    if (node.localName === 'sc-icon') {
      out.append(icon(fill(node.getAttribute('name'), scope), +node.getAttribute('size') || 24));
      return;
    }

    const el = document.createElementNS(node.namespaceURI, node.localName);
    el._on = {};
    if (node.hasAttribute('type')) el.setAttribute('type', fill(node.getAttribute('type'), scope));
    for (const { name, value } of node.attributes) {
      const bound = single(value);
      if (name in EVENTS) {
        el._on[eventFor(el, name)] = lookup(bound[1], scope);
      } else if (name === 'checked') el._checked = bound ? !!lookup(bound[1], scope) : true;
      else if (name === 'disabled') { if (!bound || lookup(bound[1], scope)) el.setAttribute(name, ''); }
      else if (name === 'options') (lookup(bound[1], scope) || []).forEach(o => el.append(new Option(o.l, o.v)));
      else if (name === 'value' && el.localName !== 'option') el._value = String(fill(value, scope));
      else el.setAttribute(name, fill(value, scope));
    }
    node.childNodes.forEach(c => build(c, scope, el));
    out.append(el);
  }

  function apply(el, from) {
    el._on = from._on;
    Object.keys(from._on || {}).forEach(type => listen(el, type));
    if (from._checked !== undefined) el.checked = from._checked;
    if (from._value !== undefined && el.value !== from._value) el.value = from._value;
  }
  function activate(el) {
    if (el.nodeType !== Node.ELEMENT_NODE) return;
    el.childNodes.forEach(activate);
    apply(el, el);
  }

  // Change only what differs, so typing, focus and animations are not interrupted.
  function patch(parent, next) {
    const old = [...parent.childNodes];
    const fresh = [...next.childNodes];
    fresh.forEach((n, i) => {
      const o = old[i];
      if (!o) { parent.append(n); activate(n); return; }
      if (o.nodeType !== n.nodeType || o.nodeName !== n.nodeName || (o.id || '') !== (n.id || '')) {
        o.replaceWith(n); activate(n); return;
      }
      if (n.nodeType === Node.TEXT_NODE) { if (o.data !== n.data) o.data = n.data; return; }
      for (const { name } of [...o.attributes]) if (!n.hasAttribute(name)) o.removeAttribute(name);
      for (const { name, value } of n.attributes) if (o.getAttribute(name) !== value) o.setAttribute(name, value);
      patch(o, n);
      apply(o, n);
    });
    old.slice(fresh.length).forEach(o => o.remove());
  }

  window.ShopBase = class {
    constructor(props) { this.props = props || {}; this.state = {}; }
    setState(change) { Object.assign(this.state, change); this._render?.(); }
  };

  window.startShop = (Component, html) => {
    const root = document.getElementById('shop');
    const template = html ? parse(html) : document.getElementById('shop-template').content;
    const shop = new Component({});
    shop._render = () => {
      const next = document.createElement('div');
      const values = shop.renderVals();
      template.childNodes.forEach(n => build(n, values, next));
      patch(root, next);
    };
    shop._render();
    shop.componentDidMount?.();
    window.shop = shop;
  };
})();
