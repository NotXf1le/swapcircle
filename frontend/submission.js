// A small durable identity survives a lost response even when the image-heavy
// draft cannot be saved. New listings must never allocate a different ID on retry.
const submissionKey = draftKey => 'swapcircle_submission_v1:' + draftKey;
const submissionPattern = /^item-custom-[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;

export function getDraftSubmissionId(draftKey, storage = localStorage, generate = () => crypto.randomUUID()) {
  const key = submissionKey(draftKey);
  const previous = storage.getItem(key);
  if (submissionPattern.test(previous || '')) return previous;
  const id = 'item-custom-' + generate();
  if (!submissionPattern.test(id)) throw new Error('invalid-submission-id');
  storage.setItem(key, id);
  return id;
}

export function clearDraftSubmissionId(draftKey, storage = localStorage) {
  try { storage.removeItem(submissionKey(draftKey)); return true; }
  catch { return false; }
}

export function isDraftSubmissionId(id) {
  return typeof id === 'string' && submissionPattern.test(id);
}

// A refreshed listing ID tells us that a commit may already have happened.
// An idempotent POST lets the server verify the exact contents before the UI
// declares success, even if a concurrent tab used the same draft identity.
export async function confirmCreatedListing(command, state, participantId, send) {
  if (command.type !== 'create' || state?.room?.activeParticipantId !== participantId ||
      !state.room.items.some(item => item.id === command.item.id && item.ownerId === participantId)) return null;
  return send(command);
}
