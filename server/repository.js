import { ApiError } from './errors.js';
import { seedRoom } from './seed.js';
import { upgradeRoom } from './room-upgrade.js';

const changed = result => Number(result?.meta?.changes || 0) === 1;

function serializeRoom(room) {
  const value = JSON.stringify(room);
  // D1 has a per-row size limit; images live in R2 and never in this document.
  if (new TextEncoder().encode(value).byteLength > 1_800_000) throw new ApiError('catalogue_capacity', 409);
  return value;
}

export class SwapRepository {
  constructor(db, now = () => Date.now()) {
    if (!db?.prepare || !db?.batch) throw new ApiError('storage_unavailable', 503);
    this.db = db;
    this.now = now;
    this.roomId = seedRoom.id;
  }
  async profile(subject) {
    return this.db.prepare('SELECT auth_subject, participant_id, name, created_at, updated_at FROM swapcircle_profiles WHERE auth_subject = ?').bind(subject).first();
  }
  async ensureRoom() {
    const room = structuredClone(seedRoom);
    await this.db.prepare('INSERT OR IGNORE INTO swapcircle_rooms (id, payload, version, updated_at) VALUES (?, ?, 1, ?)')
      .bind(this.roomId, serializeRoom(room), this.now()).run();
  }
  async head() {
    let row = await this.db.prepare('SELECT version FROM swapcircle_rooms WHERE id = ?').bind(this.roomId).first();
    if (!row) { await this.ensureRoom(); row = await this.db.prepare('SELECT version FROM swapcircle_rooms WHERE id = ?').bind(this.roomId).first(); }
    if (!row) throw new ApiError('storage_unavailable', 503);
    return Number(row.version);
  }
  async snapshot() {
    for (let attempt = 0; attempt < 5; attempt++) {
      let row = await this.db.prepare('SELECT payload, version FROM swapcircle_rooms WHERE id = ?').bind(this.roomId).first();
      if (!row) { await this.ensureRoom(); row = await this.db.prepare('SELECT payload, version FROM swapcircle_rooms WHERE id = ?').bind(this.roomId).first(); }
      if (!row) throw new ApiError('storage_unavailable', 503);
      const snapshot = { room: JSON.parse(row.payload), revision: Number(row.version) };
      const room = upgradeRoom(snapshot.room);
      if (room === snapshot.room) return snapshot;
      if (await this.compareAndSet(snapshot, room)) return { room, revision: snapshot.revision + 1 };
    }
    throw new ApiError('conflict', 409);
  }
  async compareAndSet(snapshot, room) {
    return changed(await this.db.prepare('UPDATE swapcircle_rooms SET payload = ?, version = version + 1, updated_at = ? WHERE id = ? AND version = ?')
      .bind(serializeRoom(room), this.now(), this.roomId, snapshot.revision).run());
  }
  async register(snapshot, profile, room) {
    // D1 batch is a transaction. Both statements depend on the same room
    // revision, so a stale registration cannot leave an orphan profile.
    const results = await this.db.batch([
      this.db.prepare('INSERT INTO swapcircle_profiles (auth_subject, participant_id, name, created_at, updated_at) SELECT ?, ?, ?, ?, ? WHERE EXISTS (SELECT 1 FROM swapcircle_rooms WHERE id = ? AND version = ?) ON CONFLICT(auth_subject) DO NOTHING')
        .bind(profile.auth_subject, profile.participant_id, profile.name, profile.created_at, profile.updated_at, this.roomId, snapshot.revision),
      this.db.prepare('UPDATE swapcircle_rooms SET payload = ?, version = version + 1, updated_at = ? WHERE id = ? AND version = ? AND EXISTS (SELECT 1 FROM swapcircle_profiles WHERE auth_subject = ? AND participant_id = ?)')
        .bind(serializeRoom(room), this.now(), this.roomId, snapshot.revision, profile.auth_subject, profile.participant_id)
    ]);
    return changed(results[1]);
  }
  async updateProfile(snapshot, profile, room) {
    const results = await this.db.batch([
      this.db.prepare('UPDATE swapcircle_profiles SET name = ?, updated_at = ? WHERE auth_subject = ? AND participant_id = ? AND EXISTS (SELECT 1 FROM swapcircle_rooms WHERE id = ? AND version = ?)')
        .bind(profile.name, profile.updated_at, profile.auth_subject, profile.participant_id, this.roomId, snapshot.revision),
      this.db.prepare('UPDATE swapcircle_rooms SET payload = ?, version = version + 1, updated_at = ? WHERE id = ? AND version = ? AND EXISTS (SELECT 1 FROM swapcircle_profiles WHERE auth_subject = ? AND participant_id = ? AND name = ?)')
        .bind(serializeRoom(room), this.now(), this.roomId, snapshot.revision, profile.auth_subject, profile.participant_id, profile.name)
    ]);
    return changed(results[1]);
  }
}
