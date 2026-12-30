import test from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { readFileSync } from 'node:fs';

const source = readFileSync(new URL('../worker.js', import.meta.url), 'utf8');
const { default: worker, RaidBoard } = await import(`data:text/javascript;base64,${Buffer.from(source).toString('base64')}`);
const KEY = 'test-key';
const user = '123456789012345678';

function environment() {
  const data = new Map();
  const board = new RaidBoard({ storage: {
    async get(key) { return structuredClone(data.get(key)); },
    async put(key, value) { data.set(key, structuredClone(value)); },
    async delete(key) { data.delete(key); },
    async list({ prefix }) { return new Map([...data].filter(([key]) => key.startsWith(prefix))); },
  } });
  return { data, RAID_SYNC_KEY: KEY, RAID_BOARD: { idFromName: name => name,
    get: () => ({ fetch: (url, options) => board.fetch(new Request(url, options)) }) } };
}
function token(changes = {}, key = KEY) {
  const payload = Buffer.from(JSON.stringify({ userId: user, channelId: user, exp: Date.now() + 60000, ...changes })).toString('base64url');
  return `${payload}.${createHmac('sha256', key).update(`raid-manage.${payload}`).digest('base64url')}`;
}
function raid(changes = {}) {
  return { title: 'Whatever we feel like', details: 'Bring food', image: '', color: '#c8a96e',
    startTime: new Date(Date.now() + 86400000).toISOString(), tanks: 2, healers: 4, dps: 14, ...changes };
}
const manage = (env, body, origin = 'https://passiveaggressive.us') => worker.fetch(new Request('https://proxy.test/raids/manage', {
  method: 'POST', headers: { Origin: origin, 'Content-Type': 'application/json' }, body: JSON.stringify(body) }), env);
const sync = (env, body, key = KEY) => worker.fetch(new Request('https://proxy.test/raids/sync', {
  method: 'POST', headers: { Authorization: `Bearer ${key}` }, body: JSON.stringify(body) }), env);

test('a raid with a free text name reaches the bot once and reports its result', async () => {
  const env = environment();
  const { id } = await (await manage(env, { token: token(), action: 'create', raid: raid() })).json();
  assert.deepEqual(await (await manage(env, { token: token(), action: 'status', id })).json(), { state: 'waiting' });
  const { jobs } = await (await sync(env, {})).json();
  assert.equal(jobs.length, 1);
  assert.equal(jobs[0].raid.title, 'Whatever we feel like');
  assert.equal(jobs[0].userId, user);
  assert.deepEqual(await (await sync(env, { results: [{ id, ok: true, message: 'Posted' }] })).json(), { jobs: [] });
  assert.deepEqual(await (await manage(env, { token: token(), action: 'status', id })).json(), { state: 'done', ok: true, message: 'Posted' });
});

test('rejects forged, altered and expired links and other sites', async () => {
  const env = environment();
  const good = token();
  const altered = `${Buffer.from(JSON.stringify({ userId: '999999999999999999', channelId: user, exp: Date.now() + 60000 })).toString('base64url')}.${good.split('.')[1]}`;
  for (const bad of [undefined, 'x', 'a.b', token({}, 'wrong'), token({ exp: Date.now() - 1 }), altered]) {
    assert.equal((await manage(env, { token: bad, action: 'create', raid: raid() })).status, 401);
  }
  assert.equal((await manage(env, { token: good, action: 'session' }, 'https://example.com')).status, 403);
  assert.equal(env.data.size, 0);
});

test('rejects invalid raids', async () => {
  const env = environment();
  for (const change of [{ title: ' ' }, { title: 'x'.repeat(101) }, { startTime: '2020-01-01T00:00:00Z' }, { startTime: 'soon' },
    { color: 'red' }, { image: 'http://example.com/a.png' }, { image: 'javascript:alert(1)' }, { tanks: -1 }, { dps: 41 }, { healers: 1.5 }]) {
    assert.equal((await manage(env, { token: token(), action: 'create', raid: raid(change) })).status, 400, JSON.stringify(change));
  }
  assert.equal((await manage(env, { token: token(), action: 'edit', eventId: 'abc', raid: raid() })).status, 400);
});

test('only the bot can publish the list, and anyone can read it', async () => {
  const env = environment();
  assert.equal((await sync(env, { raids: [{ id: '1' }] }, 'wrong')).status, 401);
  await sync(env, { raids: [{ id: '1' }] });
  await sync(env, {});
  const response = await worker.fetch(new Request('https://proxy.test/raids'), env);
  assert.deepEqual((await response.json()).raids, [{ id: '1' }]);
});

test('requests older than 30 minutes are dropped', async () => {
  const env = environment();
  const { id } = await (await manage(env, { token: token(), action: 'cancel', eventId: '1773069617777' })).json();
  env.data.get(`job:${id}`).createdAt -= 31 * 60000;
  assert.deepEqual(await (await sync(env, {})).json(), { jobs: [] });
  assert.equal(env.data.size, 0);
});

test('raid routes stay off until the key and storage exist', async () => {
  assert.equal((await worker.fetch(new Request('https://proxy.test/raids'), {})).status, 503);
});
