import { DatabaseSync } from 'node:sqlite';
import { readdirSync, readFileSync } from 'node:fs';
import { handleApi } from '../server/http.js';

export const ORIGIN = 'https://swapcircle.test';
export const NOW = 1_800_000_000_000;

class Statement {
  constructor(database, sql, values = []) { this.database = database; this.sql = sql; this.values = values; }
  bind(...values) { return new Statement(this.database, this.sql, values); }
  async first() { return this.database.sqlite.prepare(this.sql).get(...this.values) || null; }
  runSync() {
    const result = this.database.sqlite.prepare(this.sql).run(...this.values);
    return { success: true, meta: { changes: Number(result.changes), last_row_id: Number(result.lastInsertRowid) } };
  }
  async run() { return this.runSync(); }
}

export class SQLiteD1 {
  constructor() {
    this.sqlite = new DatabaseSync(':memory:');
    const migrations = new URL('../drizzle/', import.meta.url);
    for (const file of readdirSync(migrations).filter(name => name.endsWith('.sql')).sort()) {
      this.sqlite.exec(readFileSync(new URL(file, migrations), 'utf8'));
    }
    this.failBatchAt = -1;
  }
  prepare(sql) { return new Statement(this, sql); }
  async batch(statements) {
    this.sqlite.exec('BEGIN IMMEDIATE');
    try {
      const results = statements.map((statement, index) => {
        if (index === this.failBatchAt) throw new Error('Injected local transaction failure');
        return statement.runSync();
      });
      this.sqlite.exec('COMMIT');
      return results;
    } catch (error) {
      this.sqlite.exec('ROLLBACK');
      throw error;
    }
  }
  close() { this.sqlite.close(); }
}

export class MemoryR2 {
  objects = new Map();
  puts = 0;
  async put(key, bytes, options) {
    this.puts++;
    this.objects.set(key, { bytes: new Uint8Array(bytes), contentType: options.httpMetadata.contentType });
  }
  async get(key) {
    const object = this.objects.get(key);
    return object ? { body: object.bytes, httpEtag: '"' + key + '"' } : null;
  }
}

export function fixture(t) {
  const DB = new SQLiteD1();
  const BUCKET = new MemoryR2();
  const bindings = { DB, BUCKET };
  let now = NOW;
  t.after(() => DB.close());
  async function call(path = '/api/state', options = {}) {
    const { user, method = 'GET', body, headers: extraHeaders = {}, rawBody } = options;
    const headers = new Headers();
    if (user) {
      headers.set('oai-authenticated-user-id', `sites-test-${user}`);
      headers.set('oai-authenticated-user-email', `${user}@example.test`);
      headers.set('oai-authenticated-user-full-name', encodeURIComponent(`User ${user}`));
      headers.set('oai-authenticated-user-full-name-encoding', 'percent-encoded-utf-8');
    }
    if (method !== 'GET') { headers.set('Content-Type', 'application/json'); headers.set('Origin', ORIGIN); }
    for (const [key, value] of Object.entries(extraHeaders)) {
      if (value === null) headers.delete(key); else headers.set(key, value);
    }
    const request = new Request(ORIGIN + path, { method, headers,
      ...(method !== 'GET' ? { body: rawBody ?? JSON.stringify(body ?? {}) } : {}) });
    const response = await handleApi(request, bindings, { now: () => now });
    const payload = response.headers.get('Content-Type')?.includes('application/json') ? await response.json() : null;
    return { status: response.status, payload, response };
  }
  const post = (path, user, body, headers) => call(path, { method: 'POST', user, body, headers });
  const register = (user, name = user) => post('/api/auth/profile', user, { name });
  return { DB, BUCKET, call, post, register, setNow: value => { now = value; } };
}
