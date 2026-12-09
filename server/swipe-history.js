// A single ordered review history per participant. Older stored maps remain
// readable; new records carry the information necessary for a precise undo.
export function swipeHistoryFor(room, participantId) {
  const stored = room.swipeDecisionsByOwner?.[participantId];
  const rows = Array.isArray(stored)
    ? stored
    : Object.entries(stored || {}).map(([itemId, decision]) => ({
        itemId, decision, reviewId: 'legacy:' + itemId, beforeWanted: false, changedWish: false
      }));
  return rows.filter(row => row && typeof row.itemId === 'string' &&
    ['like', 'skip'].includes(row.decision) && typeof row.reviewId === 'string');
}

function withHistory(room, participantId, rows) {
  return { ...room, swipeDecisionsByOwner: { ...room.swipeDecisionsByOwner, [participantId]: rows } };
}

export function clearSwipeWishOwnership(room, participantId, itemId) {
  const rows = swipeHistoryFor(room, participantId);
  if (!rows.some(row => row.itemId === itemId && row.changedWish)) return room;
  return withHistory(room, participantId, rows.map(row =>
    row.itemId === itemId ? { ...row, changedWish: false } : row));
}

export function applySwipeHistory(room, participantId, command, { available, known, setWish, fail }) {
  const rows = swipeHistoryFor(room, participantId);
  const wanted = itemId => (room.wishesByOwner[participantId] || []).includes(itemId);
  const existing = itemId => rows.find(row => row.itemId === itemId);

  if (command.type === 'swipe') {
    if (!['like', 'skip'].includes(command.decision)) fail('invalid');
    if (existing(command.itemId)) return room;
    if (!available(command.itemId)) fail('unavailable');
    const beforeWanted = wanted(command.itemId);
    const changedWish = command.decision === 'like' && !beforeWanted;
    const next = changedWish ? setWish(room, command.itemId, true) : room;
    const row = { itemId: command.itemId, decision: command.decision, beforeWanted, changedWish,
      reviewId: command.reviewId, ...(command.nonce ? { resumeNonce: command.nonce } : {}) };
    return withHistory(next, participantId, [...rows, row]);
  }

  if (command.type === 'swipeUndo') {
    const row = existing(command.itemId);
    if (!row || row.reviewId !== command.reviewId) fail('stale');
    if (!available(row.itemId)) fail('unavailable');
    const next = row.changedWish && wanted(row.itemId) ? setWish(room, row.itemId, false) : room;
    return withHistory(next, participantId, rows.filter(value => value.itemId !== row.itemId));
  }

  if (command.type === 'swipeReset') {
    const reset = new Set(command.itemIds);
    const retained = rows.filter(row => !reset.has(row.itemId));
    return retained.length === rows.length ? room : withHistory(room, participantId, retained);
  }

  if (command.type === 'swipeImport') {
    const ids = new Set(rows.map(row => row.itemId));
    const additional = [];
    for (const value of command.reviews) {
      if (ids.has(value.itemId) || !known(value.itemId)) continue;
      ids.add(value.itemId);
      // Imported browser decisions never introduce or remove a wish. We can
      // preserve the earlier undo intent only if that imported wish still exists.
      additional.push({ itemId: value.itemId, decision: value.decision,
        beforeWanted: value.beforeWanted, changedWish: value.changedWish && wanted(value.itemId),
        reviewId: value.reviewId, ...(value.resumeNonce ? { resumeNonce: value.resumeNonce } : {}) });
    }
    // Historical decisions must not replace the most recent server-side undo.
    return additional.length ? withHistory(room, participantId, [...additional, ...rows]) : room;
  }
  fail('invalid');
}
