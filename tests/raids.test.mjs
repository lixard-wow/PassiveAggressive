import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const source = readFileSync(new URL('../worker.js', import.meta.url), 'utf8');
const { default: worker, RaidBoard } = await import(`data:text/javascript;base64,${Buffer.from(source).toString('base64')}`);
const page = readFileSync(new URL('../signups.html', import.meta.url), 'utf8');
const script = readFileSync(new URL('../signups.js', import.meta.url), 'utf8');
const KEY = 'test-key';

function environment() {
  const data = new Map();
  const board = new RaidBoard({ storage: {
    async get(key) { return structuredClone(data.get(key)); },
    async put(key, value) { data.set(key, structuredClone(value)); },
  } });
  return { data, RAID_SYNC_KEY: KEY, RAID_BOARD: { idFromName: name => name,
    get: () => ({ fetch: (url, options) => board.fetch(new Request(url, options)) }) } };
}
const call = (env, path, method, headers = {}, body) =>
  worker.fetch(new Request(`https://proxy.test${path}`, { method, headers, body: body && JSON.stringify(body) }), env);

test('only the bot can publish raids, and anyone can read them', async () => {
  const env = environment();
  for (const headers of [{}, { Authorization: 'Bearer wrong' }, { Origin: 'https://passiveaggressive.us' }]) {
    assert.equal((await call(env, '/raids/sync', 'POST', headers, { raids: [{ id: '1' }] })).status, 401);
  }
  assert.equal(env.data.size, 0);
  assert.equal((await call(env, '/raids/sync', 'POST', { Authorization: `Bearer ${KEY}` }, { raids: [{ id: '1' }] })).status, 200);
  assert.deepEqual((await (await call(env, '/raids', 'GET')).json()).raids, [{ id: '1' }]);
});

test('the public site has no way to create, edit or cancel a raid', async () => {
  const env = environment();
  const headers = { Origin: 'https://passiveaggressive.us', 'Content-Type': 'application/json' };
  assert.equal((await call(env, '/raids/manage', 'POST', headers, { action: 'create' })).status, 404);
  assert.equal((await call(env, '/raids', 'POST', headers, { raids: [] })).status, 405);
  assert.equal(env.data.size, 0);
  assert.doesNotMatch(page, /<form|<input|<button/);
  assert.doesNotMatch(script, /POST|manage/);
});

test('raid routes stay off until the key and storage exist', async () => {
  assert.equal((await call({}, '/raids', 'GET')).status, 503);
});
