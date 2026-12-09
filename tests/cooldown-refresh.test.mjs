import assert from 'node:assert/strict';
import test from 'node:test';
import { fixture, NOW } from './server-support.mjs';
import { exchangeEngine } from '../server/engine.js';

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
const PHOTO = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Wl6mX8AAAAASUVORK5CYII=';
const item = id => ({
  id, title: id, description: '', category: 'Books', condition: 'Good',
  imageUrls: [PHOTO]
});

async function state(f, user, version) {
  const path = version === undefined ? '/api/state' : '/api/state?version=' + encodeURIComponent(version);
  const response = await f.call(path, { user });
  assert.equal(response.status, 200);
  return response.payload;
}

async function act(f, user, command) {
  const response = await f.post('/api/action', user, command);
  assert.equal(response.status, 200);
  return response.payload;
}

async function pair(f, first, second) {
  for (const user of [first, second]) {
    assert.equal((await f.register(user)).status, 200);
    await act(f, user, { type: 'create', item: item(user + '-item') });
  }
  await act(f, first, { type: 'wish', itemId: second + '-item', value: true });
  const room = (await act(f, second, { type: 'wish', itemId: first + '-item', value: true })).room;
  assert.equal(room.serverProposals.length, 1);
  return room.serverProposals[0].id;
}

const revision = f => f.DB.sqlite.prepare('SELECT version FROM swapcircle_rooms').get().version;

for (const status of ['declined', 'cancelled', 'expired']) {
  test('polling refreshes when ' + status + ' swaps become eligible again without a database write', async t => {
    const f = fixture(t);
    const id = await pair(f, 'alice', 'bob');
    if (status === 'declined') await act(f, 'alice', { type: 'decline', id });
    else {
      const waiting = await act(f, 'alice', { type: 'accept', id });
      const waitingId = waiting.room.serverProposals[0].id;
      if (status === 'cancelled') await act(f, 'alice', { type: 'decline', id: waitingId });
      else f.setNow(NOW + DAY);
    }

    const before = await state(f, 'alice');
    const record = before.room.swapRecords[0];
    assert.equal(record.status, status);
    assert.equal(before.room.serverProposals.length, 0);
    assert.equal(exchangeEngine.lock(before.room).size, 0);
    assert.equal(exchangeEngine.available(before.room).length, before.room.items.length);
    const originalRevision = revision(f);
    const guest = await state(f);

    f.setNow(record.retryAt - 1);
    assert.equal((await state(f, 'alice', before.version)).unchanged, true);

    f.setNow(record.retryAt);
    const after = await state(f, 'alice', before.version);
    assert.notEqual(after.version, before.version);
    assert.equal(after.room.serverProposals[0].id, id);
    assert.equal(after.room.serverProposals[0].status, 'proposed');
    assert.equal(revision(f), originalRevision);
    assert.equal((await state(f, 'alice', after.version)).unchanged, true);
    assert.equal((await state(f, undefined, guest.version)).unchanged, true);
  });
}

test('each distinct cooldown expiry invalidates a version, but ordinary polls remain unchanged', async t => {
  const f = fixture(t);
  const first = await pair(f, 'alice', 'bob');
  const second = await pair(f, 'carol', 'dave');
  await act(f, 'alice', { type: 'decline', id: first });
  f.setNow(NOW + HOUR / 2);
  await act(f, 'carol', { type: 'decline', id: second });
  const before = await state(f, 'carol');
  const originalRevision = revision(f);

  f.setNow(NOW + HOUR);
  const intermediate = await state(f, 'carol', before.version);
  assert.notEqual(intermediate.version, before.version);
  assert.equal(intermediate.room.serverProposals.length, 0);
  f.setNow(NOW + 3 * HOUR / 2);
  const after = await state(f, 'carol', intermediate.version);
  assert.notEqual(after.version, intermediate.version);
  assert.equal(after.room.serverProposals[0].id, second);
  assert.equal(revision(f), originalRevision);
  f.setNow(NOW + 2 * HOUR);
  assert.equal((await state(f, 'carol', after.version)).unchanged, true);
});
