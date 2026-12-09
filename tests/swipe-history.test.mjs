import assert from 'node:assert/strict';
import test from 'node:test';
import { fixture } from './server-support.mjs';
import { createRoomController } from './room-controller-support.mjs';

const PHOTO = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Wl6mX8AAAAASUVORK5CYII=';
const item = id => ({ id, title: id, description: '', category: 'Books', condition: 'Good', imageUrls: [PHOTO] });

async function action(f, user, command, status = 200) {
  const result = await f.post('/api/action', user, command);
  assert.equal(result.status, status, JSON.stringify(result.payload));
  return result.payload;
}
async function state(f, user) {
  const result = await f.call('/api/state', { user });
  assert.equal(result.status, 200);
  return result.payload;
}
async function setup(t, ids = ['first', 'second', 'third']) {
  const f = fixture(t);
  const alice = (await f.register('alice')).payload.viewer.profile.id;
  const bob = (await f.register('bob')).payload.viewer.profile.id;
  for (const id of ids) await action(f, 'bob', { type: 'create', item: item(id) });
  return { f, alice, bob };
}

test('account history is private and authoritative across clients, ordinary catalogue reads and wishes do not create reviews', async t => {
  const { f, alice } = await setup(t);
  assert.deepEqual((await state(f, 'alice')).room.swipeHistory, []);
  await action(f, 'alice', { type: 'wish', itemId: 'third', value: true });
  assert.deepEqual((await state(f, 'alice')).room.swipeHistory, []);

  await action(f, 'alice', { type: 'swipe', itemId: 'first', decision: 'skip' });
  const result = await action(f, 'alice', { type: 'swipe', itemId: 'second', decision: 'like', nonce: 'return-1' });
  assert.deepEqual(result.room.swipeHistory.map(row => [row.itemId, row.decision]), [['first', 'skip'], ['second', 'like']]);
  assert.equal(result.room.swipeHistory[1].resumeNonce, 'return-1');
  assert.deepEqual(new Set(result.room.wishesByOwner[alice]), new Set(['third', 'second']));
  const freshClient = await state(f, 'alice');
  assert.deepEqual(freshClient.room.swipeHistory, result.room.swipeHistory);

  const duplicate = await action(f, 'alice', { type: 'swipe', itemId: 'second', decision: 'like', nonce: 'return-1' });
  assert.deepEqual(duplicate.room.swipeHistory, result.room.swipeHistory);
  assert.equal(duplicate.version, result.version);
  assert.deepEqual((await state(f, 'bob')).room.swipeHistory, []);
  assert.deepEqual((await state(f)).room.swipeHistory, []);
});

test('undo reverses only the exact swipe; independent wishlist decisions survive', async t => {
  const { f, alice } = await setup(t);
  const first = (await action(f, 'alice', { type: 'swipe', itemId: 'first', decision: 'like' })).room.swipeHistory[0];
  assert.equal(first.changedWish, true);
  const undone = await action(f, 'alice', { type: 'swipeUndo', itemId: first.itemId, reviewId: first.reviewId });
  assert.deepEqual(undone.room.swipeHistory, []);
  assert.deepEqual(undone.room.wishesByOwner[alice], []);

  const newReview = (await action(f, 'alice', { type: 'swipe', itemId: 'first', decision: 'skip' })).room.swipeHistory[0];
  assert.notEqual(newReview.reviewId, first.reviewId);
  await action(f, 'alice', { type: 'swipeUndo', itemId: first.itemId, reviewId: first.reviewId }, 409);
  assert.equal((await state(f, 'alice')).room.swipeHistory[0].reviewId, newReview.reviewId);

  await action(f, 'alice', { type: 'wish', itemId: 'second', value: true });
  const existing = (await action(f, 'alice', { type: 'swipe', itemId: 'second', decision: 'like' })).room.swipeHistory.at(-1);
  assert.equal(existing.changedWish, false);
  await action(f, 'alice', { type: 'swipeUndo', itemId: existing.itemId, reviewId: existing.reviewId });
  assert.ok((await state(f, 'alice')).room.wishesByOwner[alice].includes('second'));

  const third = (await action(f, 'alice', { type: 'swipe', itemId: 'third', decision: 'like' })).room.swipeHistory.at(-1);
  await action(f, 'alice', { type: 'wish', itemId: 'third', value: false });
  await action(f, 'alice', { type: 'wish', itemId: 'third', value: true });
  await action(f, 'alice', { type: 'swipeUndo', itemId: third.itemId, reviewId: third.reviewId });
  assert.ok((await state(f, 'alice')).room.wishesByOwner[alice].includes('third'));
});

test('two stale sessions receive the same authoritative first decision and wishlist', async t => {
  const { f, alice } = await setup(t);
  const [firstView, secondView] = await Promise.all([state(f, 'alice'), state(f, 'alice')]);
  assert.equal(firstView.version, secondView.version);
  assert.deepEqual(secondView.room.swipeHistory, []);
  const first = await action(f, 'alice', { type: 'swipe', itemId: 'first', decision: 'skip' });
  const stale = await action(f, 'alice', { type: 'swipe', itemId: 'first', decision: 'like' });
  assert.equal(stale.version, first.version);
  assert.deepEqual(stale.room.swipeHistory, first.room.swipeHistory);
  assert.equal(stale.room.swipeHistory[0].decision, 'skip');
  assert.deepEqual(stale.room.wishesByOwner[alice], []);
});

test('the real client reconciles lost successful swipe, undo, reset and import replies from authoritative refresh', async t => {
  const { f } = await setup(t);
  async function lostReply(command) {
    const initial = await state(f, 'alice');
    let posts = 0, gets = 0;
    const client = createRoomController(initial, async (path, body) => {
      if (path === '/api/action') {
        posts++;
        await action(f, 'alice', body);
        throw Object.assign(new Error('Lost response after commit'), { code: 'network' });
      }
      gets++;
      return state(f, 'alice');
    });
    const result = await client.render().reviewAction(command);
    assert.ok(result);
    const authoritative = await state(f, 'alice');
    assert.deepEqual(result.reviews, authoritative.room.swipeHistory);
    assert.deepEqual(result.wishes, authoritative.room.wishesByOwner[authoritative.room.activeParticipantId]);
    assert.equal(posts, 1);
    assert.equal(gets, 1);
    assert.deepEqual(client.messages, []);
    return result;
  }
  await lostReply({ type: 'swipe', itemId: 'first', decision: 'skip' });
  const liked = await lostReply({ type: 'swipe', itemId: 'second', decision: 'like' });
  assert.ok(liked.wishes.includes('second'));
  const review = liked.reviews.find(row => row.itemId === 'second');
  const undone = await lostReply({ type: 'swipeUndo', itemId: 'second', reviewId: review.reviewId });
  assert.equal(undone.wishes.includes('second'), false);
  assert.deepEqual((await lostReply({ type: 'swipeReset', itemIds: ['first'] })).reviews, []);
  const imported = await lostReply({ type: 'swipeImport', reviews: [{ itemId: 'third', decision: 'skip' }, { itemId: 'retired', decision: 'skip' }] });
  assert.deepEqual(imported.reviews.map(row => row.itemId), ['third']);
});

test('a failed review mutation is not reported successful if refresh lacks proof or belongs to another account', async t => {
  const { f } = await setup(t);
  const initial = await state(f, 'alice');
  const failed = async (command, refreshedUser = 'alice') => {
    const client = createRoomController(await state(f, 'alice'), async path => {
      if (path === '/api/action') throw Object.assign(new Error('No commit'), { code: 'network' });
      return state(f, refreshedUser);
    });
    assert.equal(await client.render().reviewAction(command), null);
    assert.equal(client.messages.length, 1);
  };
  await failed({ type: 'swipe', itemId: 'first', decision: 'skip' });
  await failed({ type: 'swipeImport', reviews: [{ itemId: 'first', decision: 'skip' }] });
  const reviewed = (await action(f, 'alice', { type: 'swipe', itemId: 'first', decision: 'skip' })).room.swipeHistory[0];
  await failed({ type: 'swipeUndo', itemId: 'first', reviewId: reviewed.reviewId });
  await failed({ type: 'swipeReset', itemIds: ['first'] });
  await failed({ type: 'swipeReset', itemIds: ['first'] }, 'bob');
  const unreachable = createRoomController(initial, async (path, body) => {
    if (path === '/api/action') await action(f, 'alice', body);
    throw Object.assign(new Error('Network unavailable'), { code: 'network' });
  });
  assert.equal(await unreachable.render().reviewAction({ type: 'swipe', itemId: 'second', decision: 'skip' }), null);
  assert.equal(unreachable.messages.length, 1);
  assert.ok((await state(f, 'alice')).room.swipeHistory.some(row => row.itemId === 'second'));
});

test('legacy storage maps and browser imports are compatible, idempotent, and reset only explicitly selected items', async t => {
  const { f, alice, bob } = await setup(t);
  // An existing room from the previous deployment has item-to-decision maps.
  const raw = f.DB.sqlite.prepare('SELECT payload FROM swapcircle_rooms').get();
  const room = JSON.parse(raw.payload);
  room.swipeDecisionsByOwner = { [alice]: { first: 'skip' } };
  f.DB.sqlite.prepare('UPDATE swapcircle_rooms SET payload = ?').run(JSON.stringify(room));
  const legacy = await state(f, 'alice');
  assert.deepEqual(legacy.room.swipeHistory.map(row => row.itemId), ['first']);
  await action(f, 'alice', { type: 'wish', itemId: 'second', value: true });
  const current = await action(f, 'alice', { type: 'swipe', itemId: 'third', decision: 'skip' });
  const imported = [{ itemId: 'first', decision: 'like' }, { itemId: 'second', decision: 'like', beforeWanted: true }, { itemId: 'third', decision: 'like' }];
  const merged = await action(f, 'alice', { type: 'swipeImport', reviews: imported });
  assert.deepEqual(merged.room.swipeHistory.map(row => [row.itemId, row.decision]), [['second', 'like'], ['first', 'skip'], ['third', 'skip']]);
  assert.equal(merged.room.swipeHistory.at(-1).reviewId, current.room.swipeHistory.at(-1).reviewId);
  assert.deepEqual(merged.room.wishesByOwner[alice], ['second']);
  const repeatedImport = await action(f, 'alice', { type: 'swipeImport', reviews: imported });
  assert.deepEqual(repeatedImport.room.swipeHistory, merged.room.swipeHistory);
  assert.equal(repeatedImport.version, merged.version);
  const reset = await action(f, 'alice', { type: 'swipeReset', itemIds: ['first', 'second'] });
  assert.deepEqual(reset.room.swipeHistory.map(row => row.itemId), ['third']);
  assert.deepEqual(reset.room.wishesByOwner[alice], ['second']);
  assert.deepEqual((await state(f, 'bob')).room.swipeHistory, []);
  assert.equal(reset.room.participants.some(p => p.id === bob), true);
});

test('migration retains reviewed items that are temporarily hidden and later restored', async t => {
  const { f } = await setup(t);
  await action(f, 'bob', { type: 'delete', itemId: 'first' });
  const imported = await action(f, 'alice', { type: 'swipeImport', reviews: [{ itemId: 'first', decision: 'skip' }] });
  assert.equal(imported.room.swipeHistory[0].itemId, 'first');
  await action(f, 'bob', { type: 'restore', itemId: 'first' });
  assert.equal((await state(f, 'alice')).room.swipeHistory[0].itemId, 'first');
});

test('the history retains more than a thousand valid account decisions', async t => {
  const { f, alice, bob } = await setup(t, []);
  const count = 1005;
  const raw = f.DB.sqlite.prepare('SELECT payload FROM swapcircle_rooms').get();
  const room = JSON.parse(raw.payload);
  room.items = Array.from({ length: count }, (_, i) => ({
    id: 'example-' + i, ownerId: bob, title: 'Book ' + i, category: 'Books', condition: 'Good'
  }));
  f.DB.sqlite.prepare('UPDATE swapcircle_rooms SET payload = ?').run(JSON.stringify(room));
  const reviews = room.items.map(item => ({ itemId: item.id, decision: 'skip' }));
  const imported = await action(f, 'alice', { type: 'swipeImport', reviews });
  assert.equal(imported.room.swipeHistory.length, count);
  assert.equal(imported.room.swipeHistory[0].itemId, 'example-0');
  assert.equal(imported.room.swipeHistory.at(-1).itemId, 'example-1004');
  assert.equal((await state(f, 'alice')).room.swipeHistory.length, count);
  assert.deepEqual(imported.room.wishesByOwner[alice], []);
});
