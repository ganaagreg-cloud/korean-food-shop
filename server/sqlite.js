// Gives a local SQLite file the same interface as Cloudflare D1, as far as app.js uses it.
import { readdirSync, readFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const MIGRATIONS = new URL('../migrations/', import.meta.url);

export function openDatabase(file) {
  if (file !== ':memory:') mkdirSync(dirname(file), { recursive: true });
  const sql = new DatabaseSync(file);
  sql.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000');

  const transaction = work => {
    sql.exec('BEGIN IMMEDIATE');
    try { const out = work(); sql.exec('COMMIT'); return out; } catch (e) { sql.exec('ROLLBACK'); throw e; }
  };

  sql.exec('CREATE TABLE IF NOT EXISTS migrations (name TEXT PRIMARY KEY)');
  transaction(() => {
    for (const name of readdirSync(MIGRATIONS).filter(f => f.endsWith('.sql')).sort()) {
      if (sql.prepare('SELECT 1 FROM migrations WHERE name = ?').get(name)) continue;
      sql.exec(readFileSync(new URL(name, MIGRATIONS), 'utf8'));
      sql.prepare('INSERT INTO migrations (name) VALUES (?)').run(name);
    }
  });

  const prepare = (query, args = []) => ({
    bind: (...values) => prepare(query, values),
    first: async () => sql.prepare(query).get(...args) ?? null,
    all: async () => ({ results: sql.prepare(query).all(...args) }),
    run: async () => runNow(query, args),
    query, args,
  });
  const runNow = (query, args) => ({ meta: { changes: Number(sql.prepare(query).run(...args).changes) } });
  return {
    prepare: query => prepare(query),
    batch: async list => transaction(() => list.map(s => runNow(s.query, s.args))),
    close: () => sql.close(),
  };
}
