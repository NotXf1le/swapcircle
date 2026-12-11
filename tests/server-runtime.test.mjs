import assert from 'node:assert/strict';
import test from 'node:test';
import { exchangeEngine } from '../server/engine.js';
import { SwapRepository } from '../server/repository.js';
import { fixture, NOW } from './server-support.mjs';
import { sc7Proposals as clientProposals } from '../frontend/runtime.js';

const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Wl6mX8AAAAASUVORK5CYII=';
const PHOTO = PNG;
const item = (id, overrides = {}) => ({ id, code: id, title: `Вещь ${id}`, description: 'Для обмена', category: 'books', condition: 'good', imageUrls: [PHOTO], ...overrides });

test('avatars use a stable public participant ID and stay consistent after profile edits', async t => {
  const f = fixture(t);
  const first = (await f.register('alice', 'Alice')).payload;
  const id = first.viewer.profile.id, path = first.viewer.profile.avatar;
  assert.equal(path, '/api/avatar/' + id + '.svg');
  assert.equal(first.room.participants.find(person => person.id === id).avatar, path);
  const svg = await f.call(path);
  assert.equal(svg.status, 200);
  assert.match(svg.response.headers.get('content-type'), /^image\/svg\+xml/);
  const bytes = await svg.response.text();
  assert.match(bytes, /<svg/);
  assert.ok(!bytes.includes('alice@example.test'));
  await f.post('/api/profile', 'alice', { name: 'Alice changed', city: '' });
  const next = (await f.call('/api/state', { user: 'alice' })).payload;
  assert.equal(next.viewer.profile.avatar, path);
  assert.equal(await (await f.call(path)).response.text(), bytes);
  const other = (await f.register('bob', 'Bob')).payload;
  assert.notEqual(await (await f.call(other.viewer.profile.avatar)).response.text(), bytes);
  assert.equal((await f.call('/api/avatar/not-a-member.svg')).status, 404);
});

test('public catalogue hides sample items and never auto-registers visitors', async t => {
  const f = fixture(t);
  const guest = await f.call();
  assert.equal(guest.status, 200);
  assert.equal(guest.payload.room.activeParticipantId, 'guest');
  assert.deepEqual(guest.payload.room.items, []);
  assert.deepEqual(guest.payload.room.participants, []);
  assert.deepEqual(guest.payload.viewer, { authenticated: false, registered: false, profile: null });
  const signedIn = await f.call('/api/state', { user: 'alice' });
  assert.equal(signedIn.payload.viewer.authenticated, true);
  assert.equal(signedIn.payload.viewer.registered, false);
  assert.equal(signedIn.payload.room.activeParticipantId, 'guest');
  assert.equal(signedIn.payload.viewer.email, 'alice@example.test');
  assert.equal(f.DB.sqlite.prepare('SELECT COUNT(*) AS n FROM swapcircle_profiles').get().n, 0);
  const same = await f.call('/api/state?version=' + encodeURIComponent(guest.payload.version));
  assert.equal(same.payload.unchanged, true);
  const changedViewer = await f.call('/api/state?version=' + encodeURIComponent(guest.payload.version), { user: 'alice' });
  assert.ok(changedViewer.payload.room);
  assert.notEqual(changedViewer.payload.version, guest.payload.version);
});

test('every exchange command is blocked before registration, even with malformed bodies or claimed actors', async t => {
  const f = fixture(t);
  await f.call();
  for (const type of ['wish', 'swipe', 'create', 'edit', 'delete', 'restore', 'accept', 'decline', 'meeting', 'meetingAccept', 'meetingChange', 'confirm', 'issue']) {
    const body = { type, uid: 'p-anya', actorId: 'p-anya', participantId: 'p-anya', itemId: 'item-book', value: true };
    assert.deepEqual((await f.post('/api/action', null, body)).payload, { error: 'authentication_required' });
    const signedIn = await f.post('/api/action', 'alice', body);
    assert.equal(signedIn.status, 403);
    assert.equal(signedIn.payload.error, 'registration_required');
  }
  const malformed = await f.call('/api/action', { method: 'POST', rawBody: '{broken' });
  assert.equal(malformed.status, 401);
  assert.equal((await f.post('/api/auth/profile', null, { name: 'Claimed identity', email: 'x@example.test', userId: 'p-anya' })).status, 401);
  assert.equal((await f.post('/api/profile', 'alice', { name: 'Alice' })).status, 403);
  const after = await f.call();
  assert.equal(after.payload.version, 'sc31:1:guest');
  assert.equal(f.BUCKET.puts, 0);
});

test('explicit registration is atomic and idempotent and never inherits demo possessions or wishes', async t => {
  const f = fixture(t);
  const results = await Promise.all(Array.from({ length: 12 }, () => f.register('alice', 'Алиса')));
  for (const result of results) assert.equal(result.status, 200);
  const first = results[0].payload;
  const id = first.viewer.profile.participantId;
  assert.equal(first.viewer.profile.id, id);
  assert.match(id, /^member-[a-f0-9]{40}$/);
  assert.notEqual(id, 'p-anya');
  assert.equal(first.viewer.registered, true);
  const state = (await f.call('/api/state', { user: 'alice' })).payload;
  assert.equal(state.room.activeParticipantId, id);
  assert.equal(state.room.participants.filter(person => person.id === id).length, 1);
  assert.equal(state.room.items.filter(value => value.ownerId === id).length, 0);
  assert.deepEqual(state.room.wishesByOwner[id], []);
  assert.equal(state.room.items.length, 0);
  assert.equal(f.DB.sqlite.prepare('SELECT COUNT(*) AS n FROM swapcircle_profiles').get().n, 1);
  const repeat = await f.register('alice', 'Overwritten name');
  assert.equal(repeat.payload.viewer.profile.name, 'Алиса');
  assert.equal('city' in repeat.payload.viewer.profile, false);
  assert.equal(repeat.payload.version, state.version);
});

test('failed registration rolls back both identity mapping and room mutation', async t => {
  const f = fixture(t);
  const initial = (await f.call()).payload;
  f.DB.failBatchAt = 1;
  const failed = await f.register('alice', 'Alice');
  assert.equal(failed.status, 503);
  assert.equal(f.DB.sqlite.prepare('SELECT COUNT(*) AS n FROM swapcircle_profiles').get().n, 0);
  const after = (await f.call()).payload;
  assert.equal(after.version, initial.version);
  assert.equal(after.room.participants.length, initial.room.participants.length);
  f.DB.failBatchAt = -1;
  assert.equal((await f.register('alice', 'Alice')).status, 200);
});

test('actor claims are ignored and concurrent wish updates survive revision retries', async t => {
  const f = fixture(t);
  const registration = (await f.register('alice')).payload;
  const id = registration.viewer.profile.participantId;
  await f.register('bob');
  for (const id of ['real-bob-1', 'real-bob-2']) assert.equal((await f.post('/api/action', 'bob', {type:'create', item:item(id)})).status,200);
  const [a, b] = await Promise.all(['real-bob-1', 'real-bob-2'].map(itemId => f.post('/api/action', 'alice', { type: 'wish', itemId, value: true, uid: 'p-anya', ownerId: 'p-anya' }))); 
  assert.equal(a.status, 200);
  assert.equal(b.status, 200);
  const state = (await f.call('/api/state', { user: 'alice' })).payload;
  assert.deepEqual(new Set(state.room.wishesByOwner[id]), new Set(['real-bob-1', 'real-bob-2']));
  assert.equal(state.room.wishesByOwner['p-anya'], undefined);
  const created = await f.post('/api/action', 'alice', { type: 'create', item: item('new-alice', { ownerId: 'p-anya' }), actorId: 'p-anya' });
  assert.equal(created.status, 200);
  assert.equal(created.payload.room.items.find(value => value.id === 'new-alice').ownerId, id);
  const previousPhotoWrites = f.BUCKET.puts;
  const existingBobItem = created.payload.room.items.find(value => value.id === 'real-bob-1');
  assert.ok(existingBobItem && existingBobItem.ownerId !== id);
  for (const type of ['edit', 'delete', 'restore']) {
    const result = await f.post('/api/action', 'alice', { type, itemId: existingBobItem.id, item: item(existingBobItem.id) });
    assert.equal(result.status, 409);
    assert.equal(result.payload.error, 'unavailable');
  }
  assert.equal(f.BUCKET.puts, previousPhotoWrites, 'foreign ownership must be rejected before storing photos');
});

test('profile updates affect only the trusted member and public responses never expose native identity', async t => {
  const f = fixture(t);
  const alice = (await f.register('alice', 'Алиса')).payload;
  const bob = (await f.register('bob', 'Боб')).payload;
  const result = await f.post('/api/profile', 'alice', { name: 'Алиса К.', city: 'Будва', id: bob.viewer.profile.id, email: 'forged@example.test' });
  assert.equal(result.status, 200);
  assert.equal(result.payload.viewer.profile.id, alice.viewer.profile.id);
  // Older clients may still send a city; it is ignored.
  assert.equal('city' in result.payload.viewer.profile, false);
  assert.deepEqual(Object.keys(f.DB.sqlite.prepare('SELECT * FROM swapcircle_profiles LIMIT 1').get()).includes('city'), false);
  assert.equal(result.payload.viewer.email, 'alice@example.test');
  assert.equal(result.payload.room.participants.find(person => person.id === bob.viewer.profile.id).name, 'Боб');
  const publicState = (await f.call()).payload;
  const serialized = JSON.stringify(publicState);
  assert.ok(!serialized.includes('alice@example.test'));
  assert.ok(!serialized.includes('bob@example.test'));
  assert.ok(!serialized.includes('sites-test-'));
  assert.ok(!serialized.includes('auth_subject'));
  assert.equal(publicState.room.activeParticipantId, 'guest');
  const other = (await f.call('/api/state', { user: 'bob' })).payload;
  assert.equal(other.viewer.email, 'bob@example.test');
  assert.ok(!JSON.stringify(other).includes('alice@example.test'));
  const same = (await f.call('/api/state?version=' + encodeURIComponent(result.payload.version), { user: 'alice' })).payload;
  assert.equal(same.unchanged, true);
  assert.equal(same.viewer.profile.name, 'Алиса К.');
});

test('mutations require same-origin JSON and reject malformed or oversized input', async t => {
  const f = fixture(t);
  await f.register('alice');
  const body = { type: 'wish', itemId: 'item-book', value: true };
  assert.equal((await f.post('/api/action', 'alice', body, { Origin: 'https://attacker.example' })).status, 403);
  assert.equal((await f.post('/api/action', 'alice', body, { Origin: null })).status, 403);
  assert.equal((await f.post('/api/action', 'alice', body, { 'Sec-Fetch-Site': 'cross-site' })).status, 403);
  assert.equal((await f.post('/api/action', 'alice', body, { 'Content-Type': 'text/plain' })).status, 415);
  assert.equal((await f.call('/api/action', { method: 'POST', user: 'alice', rawBody: '[]' })).status, 400);
  assert.equal((await f.call('/api/action', { method: 'POST', user: 'alice', rawBody: '{' })).status, 400);
  assert.equal((await f.post('/api/profile', 'alice', { name: 'x'.repeat(20_000) })).status, 413);
  assert.equal((await f.post('/api/profile', 'alice', { name: '\u0000Alice' })).status, 400);
  assert.equal((await f.call('/api/auth/logout', { method: 'POST', user: 'alice' })).status, 404);
  const state = (await f.call('/api/state', { user: 'alice' })).payload;
  assert.deepEqual(state.room.wishesByOwner[state.viewer.profile.id], []);
});

test('uploaded images go to content-addressed R2 media and unsupported formats never enter the room', async t => {
  const f = fixture(t);
  await f.register('alice');
  const created = await f.post('/api/action', 'alice', { type: 'create', item: item('uploaded', { imageUrls: [PNG] }) });
  assert.equal(created.status, 200);
  const photo = created.payload.room.items.find(value => value.id === 'uploaded').imageUrl;
  assert.match(photo, /^\/api\/media\/[a-f0-9]{64}\.png$/);
  assert.equal(f.BUCKET.objects.size, 1);
  const media = await f.call(photo);
  assert.equal(media.status, 200);
  assert.equal(media.response.headers.get('Content-Type'), 'image/png');
  assert.equal(media.response.headers.get('X-Content-Type-Options'), 'nosniff');
  assert.ok((await media.response.arrayBuffer()).byteLength > 40);
  const rawRoom = f.DB.sqlite.prepare('SELECT payload FROM swapcircle_rooms').get().payload;
  assert.ok(!rawRoom.includes('data:image'));
  for (const url of ['data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=', 'https://external.example/image.jpg', 'data:image/png;base64,PGh0bWw+PC9odG1sPg==']) {
    const rejected = await f.post('/api/action', 'alice', { type: 'create', item: item('invalid-image', { imageUrls: [url] }) });
    assert.equal(rejected.status, 400);
    assert.equal(rejected.payload.error, 'image_format');
  }
  assert.equal(f.BUCKET.objects.size, 1);
  assert.equal((await f.call('/api/media/not-a-hash.svg')).status, 404);
});

test('actual exchange engine enforces stages, participant membership and all handover confirmations', async t => {
  const f = fixture(t);
  const alice = (await f.register('alice')).payload.viewer.profile.id;
  const bob = (await f.register('bob')).payload.viewer.profile.id;
  await f.register('charlie');
  await f.post('/api/action', 'alice', { type: 'create', item: item('alice-book') });
  await f.post('/api/action', 'bob', { type: 'create', item: item('bob-book') });
  await f.post('/api/action', 'alice', { type: 'wish', itemId: 'bob-book', value: true });
  await f.post('/api/action', 'bob', { type: 'wish', itemId: 'alice-book', value: true });
  const state = (await f.call('/api/state', { user: 'alice' })).payload;
  const bobState = (await f.call('/api/state', { user: 'bob' })).payload;
  const charlieState = (await f.call('/api/state', { user: 'charlie' })).payload;
  // Exercise the same hosted-client selector that renders the Swaps tab.
  const proposal = clientProposals(state.room).find(cycle => exchangeEngine.people(cycle).includes(alice));
  assert.ok(proposal);
  assert.deepEqual(new Set(exchangeEngine.people(proposal)), new Set([alice, bob]));
  assert.equal(clientProposals(bobState.room)[0].id, proposal.id);
  assert.deepEqual(clientProposals(charlieState.room), []);
  assert.deepEqual((await f.call()).payload.room.serverProposals, []);
  let result = await f.post('/api/action', 'alice', { type: 'accept', id: proposal.id, uid: bob });
  assert.equal(result.status, 200);
  let record = result.payload.room.swapRecords.find(value => value.cycleKey === proposal.cycleKey);
  assert.deepEqual(record.accepted, [alice]);
  const waitingBob = (await f.call('/api/state', { user: 'bob' })).payload.room.serverProposals;
  assert.equal(waitingBob[0].status, 'waiting');
  assert.deepEqual(waitingBob[0].accepted, [alice]);
  assert.equal((await f.post('/api/action', 'alice', { type: 'confirm', id: record.id, itemId: 'alice-book' })).payload.error, 'stage');
  result = await f.post('/api/action', 'bob', { type: 'accept', id: record.id });
  assert.equal(result.status, 200);
  record = result.payload.room.swapRecords.find(value => value.id === record.id);
  assert.equal(record.status, 'meeting');
  assert.equal((await f.call('/api/state', { user: 'alice' })).payload.room.serverProposals[0].status, 'meeting');
  assert.equal((await f.post('/api/action', 'charlie', { type: 'meeting', id: record.id, time: NOW + 600_000 })).status, 403);
  result = await f.post('/api/action', 'alice', { type: 'meeting', id: record.id, time: NOW + 600_000 });
  assert.equal(result.status, 200);
  const guest = (await f.call()).payload;
  assert.equal(guest.room.swapRecords.find(value => value.id === record.id).meeting, null);
  assert.equal((await f.post('/api/action', 'bob', { type: 'meetingAccept', id: record.id, meetingTime: NOW + 700_000 })).payload.error, 'stale');
  result = await f.post('/api/action', 'bob', { type: 'meetingAccept', id: record.id, meetingTime: NOW + 600_000 });
  assert.equal(result.status, 200);
  assert.equal(result.payload.room.swapRecords.find(value => value.id === record.id).status, 'ready');
  assert.equal((await f.post('/api/action', 'charlie', { type: 'confirm', id: record.id, itemId: 'alice-book' })).status, 403);
  for (const [index, [user, itemId]] of [['alice', 'alice-book'], ['alice', 'bob-book'], ['bob', 'alice-book'], ['bob', 'bob-book']].entries()) {
    result = await f.post('/api/action', user, { type: 'confirm', id: record.id, itemId });
    assert.equal(result.status, 200);
    assert.equal(result.payload.room.swapRecords.find(value => value.id === record.id).status, index === 3 ? 'complete' : 'ready');
  }
  assert.ok(result.payload.room.items.find(value => value.id === 'alice-book').swappedAt);
  assert.ok(result.payload.room.items.find(value => value.id === 'bob-book').swappedAt);
});

test('a stale revision cannot create an orphan profile and stale room writes cannot overwrite committed state', async t => {
  const f = fixture(t);
  const repo = new SwapRepository(f.DB, () => NOW);
  const original = await repo.snapshot();
  assert.equal(await repo.compareAndSet(original, { ...original.room, title: 'Committed title' }), true);
  const profile = { auth_subject: 'stale-subject', participant_id: 'member-stale', name: 'Stale', created_at: NOW, updated_at: NOW };
  assert.equal(await repo.register(original, profile, original.room), false);
  assert.equal(await repo.profile('stale-subject'), null);
  assert.equal(await repo.compareAndSet(original, original.room), false);
  assert.equal((await repo.snapshot()).room.title, 'Committed title');
});
