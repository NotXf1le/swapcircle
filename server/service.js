import { ApiError } from './errors.js';
import { exchangeEngine } from './engine.js';
import { cleanProfile, participantIdFor, profileParticipant, publicProfile, avatarPath } from './identity.js';
import { storeCommandPhotos } from './media.js';
import { legacyParticipantIds, legacyItemIds } from './legacy-sample-ids.js';
import { swipeHistoryFor } from './swipe-history.js';

// These identifiers come from the bundled sample catalogue, not from real
// profiles. Filter by exact identity so user-created records remain intact.
const sampleItems = new Set(legacyItemIds);
const samplePeople = new Set(legacyParticipantIds);
function withoutSamples(room) {
  const items = room.items.filter(item => !sampleItems.has(item.id) && !samplePeople.has(item.ownerId));
  const visibleIds = new Set(items.map(item => item.id));
  const participants = room.participants.filter(person => !samplePeople.has(person.id));
  const wishesByOwner = Object.fromEntries(Object.entries(room.wishesByOwner || {})
    .filter(([owner]) => !samplePeople.has(owner))
    .map(([owner, wishes]) => [owner, wishes.filter(id => visibleIds.has(id))]));
  const swapRecords = (room.swapRecords || []).filter(record => record.steps.every(step =>
    !samplePeople.has(step.fromParticipantId) && !samplePeople.has(step.toParticipantId) &&
    !sampleItems.has(step.itemGivenId) && !sampleItems.has(step.itemReceivedId)));
  const swipeDecisionsByOwner = Object.fromEntries(Object.entries(room.swipeDecisionsByOwner || {})
    .filter(([owner]) => !samplePeople.has(owner))
    .map(([owner]) => [owner, swipeHistoryFor(room, owner).filter(row => visibleIds.has(row.itemId))]));
  return { ...room, participants, items, wishesByOwner, swapRecords, swipeDecisionsByOwner };
}

const RETRIES = 5;
const ACTIONS = new Set(['swipe', 'swipeUndo', 'swipeReset', 'swipeImport', 'wish', 'create', 'edit', 'delete', 'restore', 'accept', 'decline', 'meeting', 'meetingAccept', 'meetingChange', 'confirm', 'issue']);
const DOMAIN_CODES = new Set(['identity', 'invalid', 'unavailable', 'stale', 'stage', 'meeting']);

function requireIdentity(identity) {
  if (!identity?.subject) throw new ApiError('authentication_required', 401);
}

function canonicalAction(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value) || !ACTIONS.has(value.type)) throw new ApiError('invalid');
  const command = { type: value.type };
  for (const key of ['itemId', 'id', 'decision', 'value', 'time', 'place', 'meetingTime', 'meetingPlace']) {
    if (Object.hasOwn(value, key)) command[key] = value[key];
  }
  if (command.itemId !== undefined && (typeof command.itemId !== 'string' || command.itemId.length > 160)) throw new ApiError('invalid');
  if (value.type === 'wish' && (typeof value.itemId !== 'string' || !value.itemId || value.itemId.length > 160)) throw new ApiError('invalid');
  if (command.id !== undefined && (typeof command.id !== 'string' || command.id.length > 128_000)) throw new ApiError('invalid');
  const validItemId = id => typeof id === 'string' && id.length > 0 && id.length <= 160;
  if (['swipe', 'swipeUndo'].includes(value.type) && !validItemId(value.itemId)) throw new ApiError('invalid');
  if (value.type === 'swipe') {
    if (!['like', 'skip'].includes(value.decision)) throw new ApiError('invalid');
    command.reviewId = crypto.randomUUID();
    if (value.nonce !== undefined) {
      if (typeof value.nonce !== 'string' || !value.nonce || value.nonce.length > 160) throw new ApiError('invalid');
      command.nonce = value.nonce;
    }
  }
  if (value.type === 'swipeUndo') {
    if (typeof value.reviewId !== 'string' || !value.reviewId || value.reviewId.length > 200) throw new ApiError('invalid');
    command.reviewId = value.reviewId;
  }
  if (value.type === 'swipeReset') {
    if (!Array.isArray(value.itemIds) || !value.itemIds.every(validItemId)) throw new ApiError('invalid');
    command.itemIds = [...new Set(value.itemIds)];
  }
  if (value.type === 'swipeImport') {
    if (!Array.isArray(value.reviews)) throw new ApiError('invalid');
    command.reviews = value.reviews.map(row => {
      if (!row || !validItemId(row.itemId) || !['like', 'skip'].includes(row.decision)) throw new ApiError('invalid');
      return { itemId: row.itemId, decision: row.decision, beforeWanted: row.beforeWanted === true,
        changedWish: row.decision === 'like' && row.beforeWanted !== true && row.changedWish === true,
        reviewId: crypto.randomUUID(),
        ...(typeof row.resumeNonce === 'string' && row.resumeNonce.length > 0 && row.resumeNonce.length <= 160 ? { resumeNonce: row.resumeNonce } : {}) };
    });
  }
  if (value.type === 'create' || value.type === 'edit') {
    const item = value.item;
    if (!item || typeof item !== 'object' || Array.isArray(item)) throw new ApiError('invalid');
    if (['title', 'description', 'category', 'condition'].some(key => typeof item[key] !== 'string')) throw new ApiError('invalid');
    if (value.type === 'create' && (typeof item.id !== 'string' || !item.id || item.id.length > 160 || /[\u0000-\u001f\u007f]/.test(item.id))) throw new ApiError('invalid');
    if (item.code !== undefined && (typeof item.code !== 'string' || item.code.length > 80)) throw new ApiError('invalid');
    command.item = { id: item.id, code: item.code, title: item.title, description: item.description,
      category: item.category, condition: item.condition, imageUrls: item.imageUrls };
  }
  // Actor, ownership, membership and confirmation arrays are never copied from
  // the client. The retained engine derives these from the trusted participant.
  return command;
}

function matchesCreation(existing, item) {
  return !existing.deletedAt && !existing.swappedAt && existing.title === item.title.trim() && existing.description === item.description.trim() &&
    existing.category === item.category && existing.condition === item.condition &&
    existing.code === (item.code || item.id) &&
    Array.isArray(existing.imageUrls) && existing.imageUrls.length === item.imageUrls.length &&
    existing.imageUrls.every((url, index) => url === item.imageUrls[index]);
}

function act(room, participantId, command, now) {
  try { return exchangeEngine.act(room, participantId, command, now); }
  catch (error) {
    if (DOMAIN_CODES.has(error?.code)) throw new ApiError(error.code, error.code === 'identity' ? 403 : ['unavailable', 'stale', 'stage'].includes(error.code) ? 409 : 400);
    throw error;
  }
}

function publicRoom(room, participantId, now) {
  return {
    ...room,
    activeParticipantId: participantId || 'guest',
    participants: room.participants.map(person => ({
      id: person.id, name: person.name, avatarInitials: person.avatarInitials,
      accentColor: person.accentColor, simulated: person.simulated,
      avatar: avatarPath(person.id),
      ...(person.locationNote ? { locationNote: person.locationNote } : {}),
    })),
    // The catalogue and public wishes are shared for cycle matching. Swipe
    // skips and meeting details are visible only to the participants concerned.
    swipeHistory: participantId ? swipeHistoryFor(room, participantId) : [],
    swipeDecisionsByOwner: participantId && room.swipeDecisionsByOwner?.[participantId]
      ? { [participantId]: Object.fromEntries(swipeHistoryFor(room, participantId).map(row => [row.itemId, row.decision])) } : {},
    // The hosted client reads proposals from the server. Only participants in
    // a cycle may see it; guesses remain suggestions until someone accepts.
    serverProposals: participantId ? exchangeEngine.proposals(room, now)
      .filter(cycle => exchangeEngine.people(cycle).includes(participantId)) : [],
    swapRecords: (room.swapRecords || []).map(record => exchangeEngine.people(record).includes(participantId)
      ? record : { ...record, meeting: null, meetingAccepted: [], confirmed: [], issueBy: undefined }),
  };
}

// A cooldown can end without a room mutation. The latest elapsed matching
// cooldown distinguishes proposal eligibility epochs at the same revision.
function cooldownGeneration(room, now) {
  let generation = 0;
  for (const record of room.swapRecords || []) {
    if (['declined', 'expired', 'cancelled'].includes(record.status) &&
        record.retryAt > generation && record.retryAt <= now) {
      generation = record.retryAt;
    }
  }
  return generation;
}

export class SwapService {
  constructor(repository, bucket, now = () => Date.now()) {
    this.repository = repository;
    this.bucket = bucket;
    this.now = now;
  }

  async registeredProfile(identity) {
    requireIdentity(identity);
    const profile = await this.repository.profile(identity.subject);
    if (!profile) throw new ApiError('registration_required', 403);
    return profile;
  }

  async snapshot() {
    for (let attempt = 0; attempt < RETRIES; attempt++) {
      const snapshot = await this.repository.snapshot();
      const visible = withoutSamples(snapshot.room);
      const room = exchangeEngine.expire(visible, this.now());
      if (room === visible) return { ...snapshot, room: visible };
      if (await this.repository.compareAndSet(snapshot, room)) return { room, revision: snapshot.revision + 1 };
    }
    throw new ApiError('conflict', 409);
  }

  async state(identity, requestedVersion) {
    const profile = identity ? await this.repository.profile(identity.subject) : null;
    const snapshot = await this.snapshot();
    return this.result(identity, profile, snapshot, requestedVersion);
  }

  async result(identity, profile, snapshot, requestedVersion) {
    const actor = profile?.participant_id;
    const context = actor || (identity ? 'pending-' + await participantIdFor(identity.subject) : 'guest');
    const now = this.now();
    const generation = actor ? cooldownGeneration(snapshot.room, now) : 0;
    const version = `sc31:${snapshot.revision}:${context}` + (generation ? `:cooldown:${generation}` : '');
    const viewer = { authenticated: Boolean(identity), registered: Boolean(profile),
      ...(identity ? { name: profile?.name || identity.name || '', email: identity.email || '' } : {}),
      profile: publicProfile(profile) };
    if (requestedVersion === version) return { unchanged: true, version, viewer };
    return { room: publicRoom(snapshot.room, actor, now), version, viewer };
  }

  async register(identity, values) {
    requireIdentity(identity);
    const existing = await this.repository.profile(identity.subject);
    if (existing) return this.state(identity);
    const data = cleanProfile(values);
    const profile = { auth_subject: identity.subject, participant_id: await participantIdFor(identity.subject),
      ...data, created_at: this.now(), updated_at: this.now() };
    for (let attempt = 0; attempt < RETRIES; attempt++) {
      if (await this.repository.profile(identity.subject)) return this.state(identity);
      const snapshot = await this.snapshot();
      // Another request for this identity may commit between the profile read
      // and room read. Its participant and profile were committed together.
      if (snapshot.room.participants.some(person => person.id === profile.participant_id)) return this.state(identity);
      const room = { ...snapshot.room, activeParticipantId: 'guest',
        participants: [...snapshot.room.participants, profileParticipant(profile)],
        wishesByOwner: { ...snapshot.room.wishesByOwner, [profile.participant_id]: [] } };
      if (await this.repository.register(snapshot, profile, room)) {
        return this.result(identity, profile, { room, revision: snapshot.revision + 1 });
      }
    }
    throw new ApiError('conflict', 409);
  }

  async updateProfile(identity, values) {
    const existing = await this.registeredProfile(identity);
    const profile = { ...existing, ...cleanProfile(values), updated_at: this.now() };
    for (let attempt = 0; attempt < RETRIES; attempt++) {
      const snapshot = await this.snapshot();
      const room = { ...snapshot.room, participants: snapshot.room.participants.map(person => person.id === profile.participant_id ? profileParticipant(profile) : person) };
      if (await this.repository.updateProfile(snapshot, profile, room)) {
        return this.result(identity, profile, { room, revision: snapshot.revision + 1 });
      }
    }
    throw new ApiError('conflict', 409);
  }

  async action(identity, value) {
    const profile = await this.registeredProfile(identity);
    let command = canonicalAction(value);
    if (command.type === 'create' && sampleItems.has(command.item.id)) throw new ApiError('invalid');
    let photosStored = false;
    for (let attempt = 0; attempt < RETRIES; attempt++) {
      const snapshot = await this.snapshot();
      if (command.type === 'create') {
        const existing = snapshot.room.items.find(item => item.id === command.item.id);
        if (existing) {
          if (existing.ownerId !== profile.participant_id) throw new ApiError('invalid');
          const normalized = photosStored ? command : await storeCommandPhotos(command, this.bucket, { persist: false });
          if (!matchesCreation(existing, normalized.item)) throw new ApiError('submission_conflict', 409);
          // The original creation is already durable. Replays neither update
          // the listing nor consume another revision or upload the same media.
          return this.result(identity, profile, snapshot);
        }
      }
      // Permission/stage validation precedes any media upload. The actual
      // exchange engine is evaluated again after a concurrent revision changes.
      let room = act(snapshot.room, profile.participant_id, command, this.now());
      if (room === snapshot.room) return this.result(identity, profile, snapshot);
      if (!photosStored && (command.type === 'create' || command.type === 'edit')) {
        command = await storeCommandPhotos(command, this.bucket);
        photosStored = true;
        room = act(snapshot.room, profile.participant_id, command, this.now());
      }
      room.activeParticipantId = 'guest';
      if (await this.repository.compareAndSet(snapshot, room)) {
        return this.result(identity, profile, { room, revision: snapshot.revision + 1 });
      }
    }
    throw new ApiError('conflict', 409);
  }
}
