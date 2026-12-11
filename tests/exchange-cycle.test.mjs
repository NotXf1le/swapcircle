import assert from 'node:assert/strict';
import test from 'node:test';
import { fixture, NOW } from './server-support.mjs';
import { exchangeEngine } from '../server/engine.js';

const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Wl6mX8AAAAASUVORK5CYII=';

test('six registered participants complete a shared exchange at UDG', async t => {
  const f = fixture(t);
  const users = Array.from({ length: 6 }, (_, index) => `person-${index}`);
  const items = users.map((_, index) => `item-${index}`);
  const participants = [];
  const act = async (user, command) => {
    const result = await f.post('/api/action', user, command);
    assert.equal(result.status, 200);
    return result.payload.room;
  };
  for (const [index, user] of users.entries()) {
    const registration = await f.register(user, user, '');
    participants.push(registration.payload.viewer.profile.id);
    await act(user, { type: 'create', item: { id: items[index], title: `Item ${index}`, description: 'Synthetic test listing', category: 'books', condition: 'good', imageUrls: [PNG] } });
  }
  for (const [index, user] of users.entries()) {
    await act(user, { type: 'wish', itemId: items[(index + 1) % items.length], value: true });
  }
  const offers = await Promise.all(users.map(user => f.call('/api/state', { user })));
  const proposal = offers[0].payload.room.serverProposals[0];
  assert.equal(proposal.steps.length, 6);
  for (const offer of offers) assert.equal(offer.payload.room.serverProposals[0].id, proposal.id);
  let room = await act(users[0], { type: 'accept', id: proposal.id });
  const id = room.swapRecords.at(-1).id;
  assert.equal(room.swapRecords.at(-1).status, 'waiting');
  assert.deepEqual(new Set(exchangeEngine.lock(room)), new Set(items));
  const premature = await f.post('/api/action', users[0], { type: 'confirm', id, itemId: items[0] });
  assert.equal(premature.payload.error, 'stage');
  const reserved = await f.post('/api/action', users[0], { type: 'delete', itemId: items[0] });
  assert.equal(reserved.payload.error, 'unavailable');
  for (const user of users.slice(1)) room = await act(user, { type: 'accept', id });
  assert.equal(room.swapRecords.at(-1).status, 'meeting');
  const time = NOW + 600_000;
  const past = await f.post('/api/action', users[0], { type: 'meeting', id, time: NOW - 60_000 });
  assert.equal(past.payload.error, 'meeting');
  room = await act(users[0], { type: 'meeting', id, time, place: 'UDG' });
  assert.equal(room.swapRecords.at(-1).meeting.place, 'UDG');
  assert.equal(room.swapRecords.at(-1).meetingAccepted.length, 1);
  const stale = await f.post('/api/action', users[1], { type: 'meetingAccept', id, meetingTime: time - 60_000 });
  assert.equal(stale.payload.error, 'stale');
  for (const [index, user] of users.slice(1).entries()) {
    room = await act(user, { type: 'meetingAccept', id, meetingTime: time, meetingPlace: 'UDG' });
    assert.equal(room.swapRecords.at(-1).status, index === users.length - 2 ? 'ready' : 'meeting');
  }
  assert.equal(room.swapRecords.at(-1).status, 'ready');
  f.setNow(time);
  const steps = room.swapRecords.at(-1).steps;
  const first = steps[0];
  const firstUser = users[participants.indexOf(first.fromParticipantId)];
  const confirmation = { type: 'confirm', id, itemId: first.itemGivenId };
  room = await act(firstUser, confirmation);
  room = await act(firstUser, confirmation);
  assert.equal(room.swapRecords.at(-1).confirmed.length, 1);
  assert.equal(exchangeEngine.lock(room).size, items.length);
  for (const step of steps) for (const member of [step.fromParticipantId, step.toParticipantId]) {
    if (room.swapRecords.at(-1).confirmed.includes(exchangeEngine.stepKey(step, member))) continue;
    room = await act(users[participants.indexOf(member)], { type: 'confirm', id, itemId: step.itemGivenId });
    assert.equal(room.swapRecords.at(-1).status,
      room.swapRecords.at(-1).confirmed.length === steps.length * 2 ? 'complete' : 'ready');
  }
  assert.equal(room.swapRecords.at(-1).status, 'complete');
  assert.equal(room.swapRecords.at(-1).confirmed.length, 12);
  assert.equal(room.items.filter(item => item.swappedAt === time).length, items.length);
  assert.equal(exchangeEngine.lock(room).size, 0);
  assert.equal(exchangeEngine.available(room).length, 0);
  assert.deepEqual(room.serverProposals, []);
});

test('retired catalogue entries are removed from existing rooms without losing member data', async t => {
  const f = fixture(t);
  const member = (await f.register('existing', 'Existing member')).payload.viewer.profile.id;
  const created = await f.post('/api/action', 'existing', { type: 'create', item: { id: 'existing-item', title: 'Existing item', description: '', category: 'Books', condition: 'Good', imageUrls: [PNG] } });
  assert.equal(created.status, 200);
  const row = f.DB.sqlite.prepare('SELECT id, payload FROM swapcircle_rooms').get();
  const stored = JSON.parse(row.payload);
  stored.participants.push({ id: 'p-anya', name: 'Retired sample participant', simulated: true });
  stored.items.push({ id: 'item-book', ownerId: 'p-anya', title: 'Retired sample', imageUrls: [] });
  stored.wishesByOwner['p-anya'] = ['existing-item'];
  stored.wishesByOwner[member] = ['item-book'];
  delete stored.schemaVersion;
  f.DB.sqlite.prepare('UPDATE swapcircle_rooms SET payload = ? WHERE id = ?').run(JSON.stringify(stored), row.id);
  const state = (await f.call('/api/state', { user: 'existing' })).payload;
  assert.equal(state.viewer.profile.id, member);
  assert.deepEqual(state.room.items.map(item => item.id), ['existing-item']);
  assert.deepEqual(state.room.participants.map(person => person.id), [member]);
  assert.deepEqual(state.room.wishesByOwner[member], []);
  assert.equal(state.room.wishesByOwner['p-anya'], undefined);
});

test('existing active swaps and valid wishes survive retirement of old catalogue records', async t => {
  const f = fixture(t);
  const first = (await f.register('first', 'First')).payload.viewer.profile.id;
  const second = (await f.register('second', 'Second')).payload.viewer.profile.id;
  for (const user of ['first', 'second']) {
    const result = await f.post('/api/action', user, { type: 'create', item: { id: user + '-owned', title: user, description: '', category: 'Books', condition: 'Good', imageUrls: [PNG] } });
    assert.equal(result.status, 200);
  }
  await f.post('/api/action', 'first', { type: 'wish', itemId: 'second-owned', value: true });
  await f.post('/api/action', 'second', { type: 'wish', itemId: 'first-owned', value: true });
  const proposal = (await f.call('/api/state', { user: 'first' })).payload.room.serverProposals[0];
  const waiting = (await f.post('/api/action', 'first', { type: 'accept', id: proposal.id })).payload.room.swapRecords[0];
  const row = f.DB.sqlite.prepare('SELECT id, payload FROM swapcircle_rooms').get();
  const stored = JSON.parse(row.payload);
  stored.participants.push({ id: 'p-anya', name: 'Retired sample', simulated: true });
  stored.items.push({ id: 'item-book', ownerId: 'p-anya', title: 'Retired sample', imageUrls: [] });
  stored.wishesByOwner[first].push('item-book');
  delete stored.schemaVersion;
  f.DB.sqlite.prepare('UPDATE swapcircle_rooms SET payload = ? WHERE id = ?').run(JSON.stringify(stored), row.id);
  const visible = (await f.call('/api/state', { user: 'first' })).payload.room;
  assert.deepEqual(visible.wishesByOwner[first], ['second-owned']);
  assert.deepEqual(visible.wishesByOwner[second], ['first-owned']);
  assert.deepEqual(visible.swapRecords[0], waiting);
  const accepted = await f.post('/api/action', 'second', { type: 'accept', id: waiting.id });
  assert.equal(accepted.status, 200);
  const persisted = JSON.parse(f.DB.sqlite.prepare('SELECT payload FROM swapcircle_rooms').get().payload);
  assert.equal(persisted.swapRecords[0].status, 'meeting');
  assert.deepEqual(persisted.wishesByOwner[first], ['second-owned']);
  assert.equal(persisted.participants.some(person => person.id === 'p-anya'), false);
  assert.equal(persisted.items.some(item => item.id === 'item-book'), false);
});
