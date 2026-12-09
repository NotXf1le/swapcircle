// Confirmation comes from the current server-owned room, never the attempted
// client gesture. The identity guard also prevents cross-session receipts.
export function reviewState(result, participantId) {
  const room = result?.room;
  if (!room || room.activeParticipantId !== participantId || !Array.isArray(room.swipeHistory)) return null;
  return { reviews: room.swipeHistory, wishes: room.wishesByOwner?.[participantId] || [] };
}

export function confirmedReviewOutcome(command, result, participantId) {
  const state = reviewState(result, participantId);
  if (!state) return false;
  const reviewed = new Set(state.reviews.map(row => row.itemId));
  switch (command.type) {
    case 'swipe':
      // Another device may have won the race; the deck renders that result.
      return reviewed.has(command.itemId);
    case 'swipeUndo':
      return !reviewed.has(command.itemId);
    case 'swipeReset':
      return command.itemIds.every(id => !reviewed.has(id));
    case 'swipeImport': {
      if (!Array.isArray(result.room.items)) return false;
      // Import accepts only known foreign items. Stale/deleted but retained
      // listings remain eligible for migration, just like the server command.
      const known = new Set(result.room.items.filter(item => item.ownerId !== participantId).map(item => item.id));
      return command.reviews.every(row => !known.has(row.itemId) || reviewed.has(row.itemId));
    }
    default:
      return false;
  }
}
