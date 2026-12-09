import { ApiError } from './errors.js';

// These headers are supplied by Sites dispatch. Never accept identity from JSON,
// query parameters, browser storage, or a client-selected participant ID.
export function readSitesIdentity(request) {
  const subject = request.headers.get('oai-authenticated-user-id')?.trim();
  if (!subject || subject.length > 512) return null;
  const email = (request.headers.get('oai-authenticated-user-email') || '').slice(0, 254);
  let name = request.headers.get('oai-authenticated-user-full-name') || '';
  if (request.headers.get('oai-authenticated-user-full-name-encoding') === 'percent-encoded-utf-8') {
    try { name = decodeURIComponent(name); } catch { name = ''; }
  }
  return { subject, email, name: name.trim().slice(0, 160) };
}

export function requireSitesIdentity(request) {
  const identity = readSitesIdentity(request);
  if (!identity) throw new ApiError('authentication_required', 401);
  return identity;
}

export async function participantIdFor(subject) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('SwapCircle participant\0' + subject));
  return 'member-' + [...new Uint8Array(digest)].map(n => n.toString(16).padStart(2, '0')).join('').slice(0, 40);
}

export function cleanProfile(values) {
  const name = typeof values?.name === 'string' ? values.name.trim() : '';
  const city = typeof values?.city === 'string' ? values.city.trim() : '';
  if (!name || name.length > 60 || /[\u0000-\u001f\u007f]/.test(name)) throw new ApiError('name');
  if (city.length > 80 || /[\u0000-\u001f\u007f]/.test(city)) throw new ApiError('city');
  return { name, city };
}

export function publicProfile(profile) {
  return profile ? { id: profile.participant_id, participantId: profile.participant_id, name: profile.name, city: profile.city, avatar: avatarPath(profile.participant_id) } : null;
}

export function avatarPath(id) {
  return /^member-[a-f0-9]{40}$/.test(id || '') ? '/api/avatar/' + id + '.svg' : null;
}

export function profileParticipant(profile) {
  const words = profile.name.trim().split(/\s+/);
  const initials = words.length > 1
    ? Array.from(words[0])[0] + Array.from(words.at(-1))[0]
    : Array.from(words[0]).slice(0, 2).join('');
  return { id: profile.participant_id, name: profile.name, locationNote: profile.city,
    avatarInitials: initials.toUpperCase(), accentColor: '#FF5C0A', simulated: false };
}
