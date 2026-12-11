import { categoryId, conditionId } from './catalog-ids.js';
import { swipeHistoryFor } from './swipe-history.js';

// The catalogue is stored as one JSON document. Its format version lives in
// the document itself; the repository upgrades older documents once, on read,
// and writes the result back.
export const ROOM_SCHEMA_VERSION = 2;

const demoPeople = new Set(['p-anya', 'p-boris', 'p-daniil', 'p-eva', 'p-lev', 'p-vera']);
const demoItems = new Set(['item-book', 'item-headphones', 'item-game', 'item-camera', 'item-coffee', 'item-vinyl']);
const isDemoPerson = id => demoPeople.has(id) || /^p-shopify-\d+$/.test(id);
const isDemoItemId = id => demoItems.has(id) || /^shopify-\d+$/.test(id);
const isDemoItem = item => isDemoItemId(item.id) || isDemoPerson(item.ownerId);

// Version 2: drop the retired demonstration catalogue, store category and
// condition as English IDs, and drop the city copied onto participants.
function toVersion2(room) {
  const items = room.items
    .filter(item => !isDemoItem(item))
    .map(item => ({ ...item, category: categoryId(item.category), condition: conditionId(item.condition) }));
  const itemIds = new Set(items.map(item => item.id));
  return {
    ...room,
    participants: room.participants
      .filter(person => !isDemoPerson(person.id))
      .map(({ locationNote, ...person }) => person),
    items,
    wishesByOwner: Object.fromEntries(Object.entries(room.wishesByOwner || {})
      .filter(([owner]) => !isDemoPerson(owner))
      .map(([owner, wishes]) => [owner, (wishes || []).filter(id => itemIds.has(id))])),
    swapRecords: (room.swapRecords || []).filter(record => record.steps.every(step =>
      !isDemoPerson(step.fromParticipantId) && !isDemoPerson(step.toParticipantId) &&
      !isDemoItemId(step.itemGivenId) && !isDemoItemId(step.itemReceivedId))),
    swipeDecisionsByOwner: Object.fromEntries(Object.entries(room.swipeDecisionsByOwner || {})
      .filter(([owner]) => !isDemoPerson(owner))
      .map(([owner]) => [owner, swipeHistoryFor(room, owner).filter(row => itemIds.has(row.itemId))])),
    schemaVersion: 2,
  };
}

const steps = { 2: toVersion2 };

export function upgradeRoom(room) {
  let current = room;
  for (let version = (room.schemaVersion || 1) + 1; version <= ROOM_SCHEMA_VERSION; version++) current = steps[version](current);
  return current;
}
