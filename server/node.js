// Entry for an ordinary computer or server: `npm start`.
// PORT        default 3000
// HOST        default 127.0.0.1 (this computer only)
// DATABASE    default data/shop.db
// GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET turn on "Continue with Google"
// `npm start` also reads these from a file named .env, if there is one.
// TRUST_PROXY set to 1 only behind nginx, Caddy or similar that sets X-Forwarded-For and X-Forwarded-Proto
import { createReadStream, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, sep } from 'node:path';
import { Readable } from 'node:stream';
import { fileURLToPath } from 'node:url';
import { handle } from './app.js';
import { googleFrom } from './google.js';
import settings from './settings.js';
import { openDatabase } from './sqlite.js';

const ROOT = fileURLToPath(new URL('../public/', import.meta.url));
const { PORT = 3000, HOST = '127.0.0.1', DATABASE = fileURLToPath(new URL('../data/shop.db', import.meta.url)), TRUST_PROXY } = process.env;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml' };
// The same security headers Cloudflare reads from this file.
const HEADERS = readFileSync(join(ROOT, '_headers'), 'utf8').split('\n').filter(l => /^\s+\S/.test(l)).map(l => { const i = l.indexOf(':'); return [l.slice(0, i).trim(), l.slice(i + 1).trim()]; });
const MAX_BODY = 100_000;

const db = openDatabase(DATABASE);
const google = googleFrom(process.env);

function sendFile(req, res, pathname) {
  let path;
  try { path = normalize(join(ROOT, decodeURIComponent(pathname))); } catch { path = ''; }
  if (path.endsWith(sep)) path += 'index.html';
  else if (!extname(path)) path += '.html';
  const type = TYPES[extname(path)];
  const info = type && path.startsWith(ROOT) && !path.includes('\0') && statSync(path, { throwIfNoEntry: false });
  if (!info || !info.isFile()) { res.writeHead(404, { 'content-type': 'text/plain' }); return res.end('Not found'); }
  const tag = `"${info.size.toString(36)}-${Math.round(info.mtimeMs).toString(36)}"`;
  const headers = { 'content-type': type, etag: tag, 'cache-control': type.startsWith('image/') ? 'public, max-age=86400' : 'no-cache', ...Object.fromEntries(HEADERS) };
  if (req.headers['if-none-match'] === tag) { res.writeHead(304, headers); return res.end(); }
  res.writeHead(200, { ...headers, 'content-length': info.size });
  if (req.method === 'HEAD') return res.end();
  createReadStream(path).pipe(res);
}

async function readBody(req) {
  const parts = [];
  let size = 0;
  for await (const part of req) {
    if ((size += part.length) > MAX_BODY) return null;
    parts.push(part);
  }
  return Buffer.concat(parts);
}

createServer(async (req, res) => {
  try {
    const secure = !!TRUST_PROXY && req.headers['x-forwarded-proto'] === 'https';
    const url = new URL(req.url, `${secure ? 'https' : 'http'}://${req.headers.host || 'localhost'}`);
    if (!url.pathname.startsWith('/api/')) {
      if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); return res.end(); }
      return sendFile(req, res, url.pathname);
    }
    const body = req.method === 'POST' ? await readBody(req) : undefined;
    if (body === null) { res.writeHead(413, { connection: 'close' }); return res.end(); }
    // The last address in X-Forwarded-For is the one our own proxy added.
    const ip = (TRUST_PROXY && req.headers['x-forwarded-for']?.split(',').pop().trim()) || req.socket.remoteAddress;
    const answer = await handle(new Request(url, { method: req.method, headers: req.headers, body }), { db, ip, secure, settings, google });
    const cookies = answer.headers.getSetCookie();
    res.writeHead(answer.status, { ...Object.fromEntries(answer.headers), ...(cookies.length && { 'set-cookie': cookies }) });
    if (!answer.body) return res.end();
    Readable.fromWeb(answer.body).pipe(res);
  } catch (e) {
    console.error(e);
    if (!res.headersSent) res.writeHead(400);
    res.end();
  }
}).listen(+PORT, HOST, () => console.log(`Shop:  http://localhost:${PORT}\nStaff: http://localhost:${PORT}/staff`));
