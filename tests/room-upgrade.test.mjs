import test from 'node:test';
import assert from 'node:assert/strict';
import { upgradeRoom, ROOM_SCHEMA_VERSION } from '../server/room-upgrade.js';
import { categoryId, conditionId } from '../server/catalog-ids.js';
import { fixture } from './server-support.mjs';

const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Wl6mX8AAAAASUVORK5CYII=';

const member = 'member-' + 'a'.repeat(40);
const oldRoom = () => ({
  id: 'swapcircle-shopify-poc',
  participants: [
    { id: member, name: 'Ana', locationNote: 'Podgorica' },
    { id: 'p-shopify-12', name: 'Demo' },
    { id: 'p-vera', name: 'Demo Vera' },
  ],
  items: [
    { id: 'item-custom-1', ownerId: member, category: 'Книги и учебники', condition: 'Хорошее' },
    { id: 'item-custom-2', ownerId: member, category: 'Прочее', condition: 'Не указано' },
    { id: 'shopify-007', ownerId: 'p-shopify-12', category: 'Фото и оптика', condition: 'Новое' },
    { id: 'item-book', ownerId: member, category: 'Книги и учебники', condition: 'Новое' },
  ],
  wishesByOwner: { [member]: ['shopify-007', 'item-custom-2'], 'p-vera': ['item-custom-1'] },
  swapRecords: [
    { id: 'kept', steps: [{ fromParticipantId: member, toParticipantId: member, itemGivenId: 'item-custom-1' }] },
    { id: 'demo', steps: [{ fromParticipantId: 'p-vera', toParticipantId: member, itemGivenId: 'shopify-007' }] },
  ],
  swipeDecisionsByOwner: { [member]: { 'shopify-007': 'like', 'item-custom-2': 'skip' }, 'p-vera': [] },
});

test('version 2 drops demo data, converts category and condition to IDs and drops cities', () => {
  const room = upgradeRoom(oldRoom());
  assert.equal(room.schemaVersion, ROOM_SCHEMA_VERSION);
  assert.deepEqual(room.participants, [{ id: member, name: 'Ana' }]);
  assert.deepEqual(room.items.map(i => [i.id, i.category, i.condition]), [
    ['item-custom-1', 'books', 'good'],
    ['item-custom-2', 'other', 'unspecified'],
  ]);
  assert.deepEqual(room.wishesByOwner, { [member]: ['item-custom-2'] });
  assert.deepEqual(room.swapRecords.map(r => r.id), ['kept']);
  assert.deepEqual(room.swipeDecisionsByOwner[member].map(r => r.itemId), ['item-custom-2']);
  assert.equal(room.swipeDecisionsByOwner['p-vera'], undefined);
});

test('an up-to-date room is returned unchanged', () => {
  const room = upgradeRoom(oldRoom());
  assert.equal(upgradeRoom(room), room);
});

test('unknown values pass through; Russian values from old clients are mapped', () => {
  assert.equal(categoryId('Одежда и аксессуары'), 'clothing');
  assert.equal(conditionId('Удовлетворительное'), 'fair');
  assert.equal(categoryId('books'), 'books');
  assert.equal(categoryId('Something else'), 'Something else');
});

test('the server upgrades a stored old room once and normalises legacy values in new listings', async t => {
  const f = fixture(t);
  const id = (await f.register('ana', 'Ana')).payload.viewer.profile.id;
  const row = f.DB.sqlite.prepare('SELECT id, payload, version FROM swapcircle_rooms').get();
  const stored = JSON.parse(row.payload);
  delete stored.schemaVersion;
  stored.items.push({ id: 'item-custom-old', ownerId: id, title: 'Old', description: '', category: 'Дом и кофе', condition: 'Отличное', imageUrls: [PNG] });
  f.DB.sqlite.prepare('UPDATE swapcircle_rooms SET payload = ? WHERE id = ?').run(JSON.stringify(stored), row.id);
  const state = (await f.call('/api/state', { user: 'ana' })).payload;
  assert.deepEqual(state.room.items.map(i => [i.category, i.condition]), [['home', 'excellent']]);
  const persisted = f.DB.sqlite.prepare('SELECT payload, version FROM swapcircle_rooms').get();
  assert.equal(JSON.parse(persisted.payload).schemaVersion, ROOM_SCHEMA_VERSION);
  await f.call('/api/state', { user: 'ana' });
  assert.equal(f.DB.sqlite.prepare('SELECT version FROM swapcircle_rooms').get().version, persisted.version, 'upgrade runs once');
  const created = await f.post('/api/action', 'ana', { type: 'create', item: { id: 'item-custom-new', title: 'New', description: '', category: 'Спорт и хобби', condition: 'Как новое', imageUrls: [PNG] } });
  assert.equal(created.status, 200);
  const item = created.payload.room.items.find(i => i.id === 'item-custom-new');
  assert.deepEqual([item.category, item.condition], ['sports', 'like-new']);
});
