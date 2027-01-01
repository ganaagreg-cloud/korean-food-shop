// The pages have no build step that would notice a wrong name, so these checks do.
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';

const dir = new URL('../public/', import.meta.url);
const read = f => readFileSync(new URL(f, dir), 'utf8');
const pages = readdirSync(dir).filter(f => f.endsWith('.html') && f !== 'staff.html');
const { PARTS, ICONS } = runInNewContext(read('parts.js') + ';({ PARTS, ICONS })');
const { T } = runInNewContext(read('texts.js') + ';({ T })');
const scripts = ['parts.js', 'shop.js', 'order-view.js', ...readdirSync(new URL('pages/', dir)).map(f => 'pages/' + f)];

test('every link, picture and script exists', () => {
  for (const [name, html] of [...pages.map(f => [f, read(f)]), ['parts.js', read('parts.js')]]) {
    for (const [, url] of html.matchAll(/(?:href|src|srcset)="([^"{]+)"/g)) {
      if (/^https:/.test(url) || url === './') continue;
      assert.ok(!url.startsWith('/'), `${name}: ${url} must be relative, the preview is in a subfolder`);
      assert.ok(existsSync(new URL(/\.\w+$/.test(url) ? url : url + '.html', dir)), `${name}: ${url}`);
    }
  }
});

test('every part, icon and text exists, in all three languages', () => {
  const all = [...pages, ...scripts].map(read).join('\n');
  for (const [, n] of all.matchAll(/<sc-part name="(\w+)"/g)) assert.ok(n === 'page' || PARTS[n], `part ${n}`);
  for (const [, n] of all.matchAll(/<sc-icon name="(\w+)"/g)) assert.ok(ICONS[n], `icon ${n}`);
  for (const [, k] of all.matchAll(/\{\{t\.(\w+)\}\}/g)) if (k !== 'sellerV') for (const l in T) assert.ok(T[l][k], `text ${l}.${k}`);
  const server = readFileSync(new URL('../server/app.js', import.meta.url), 'utf8');
  for (const [, k] of (all + server).matchAll(/'(e[A-Z]\w+)'/g)) for (const l in T) assert.ok(T[l][k], `message ${l}.${k}`);
  assert.deepEqual(Object.keys(T.ko).sort(), Object.keys(T.mn).sort());
  assert.deepEqual(Object.keys(T.en).sort(), Object.keys(T.mn).sort());
});
