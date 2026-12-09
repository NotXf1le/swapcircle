import { ApiError } from './errors.js';
import { readSitesIdentity, requireSitesIdentity } from './identity.js';
import { mediaResponse } from './media.js';
import { SwapRepository } from './repository.js';
import { SwapService } from './service.js';
import { createHashAvatar } from 'agent-avatars';

const PROFILE_BODY_LIMIT = 16_384;
const ACTION_BODY_LIMIT = 16_000_000;
const JSON_HEADERS = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'private, no-store',
  'X-Content-Type-Options': 'nosniff', 'Vary': 'Cookie, oai-authenticated-user-id, oai-authenticated-user-email, oai-authenticated-user-full-name' };

function json(value, status = 200) {
  return new Response(JSON.stringify(value), { status, headers: JSON_HEADERS });
}

function requireSameOrigin(request) {
  if (request.headers.get('Sec-Fetch-Site') === 'cross-site') throw new ApiError('cross_origin', 403);
  const origin = request.headers.get('Origin');
  if (!origin || origin !== new URL(request.url).origin) throw new ApiError('cross_origin', 403);
  const type = (request.headers.get('Content-Type') || '').split(';', 1)[0].trim().toLowerCase();
  if (type !== 'application/json') throw new ApiError('json_required', 415);
}

async function readJson(request, limit) {
  const declaredLength = Number(request.headers.get('Content-Length') || 0);
  if (!Number.isFinite(declaredLength) || declaredLength < 0 || declaredLength > limit) throw new ApiError('body_too_large', 413);
  if (!request.body) throw new ApiError('invalid');
  const reader = request.body.getReader();
  const chunks = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > limit) { await reader.cancel(); throw new ApiError('body_too_large', 413); }
      chunks.push(value);
    }
  } finally { reader.releaseLock(); }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.length; }
  let body;
  try { body = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes)); }
  catch { throw new ApiError('invalid'); }
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw new ApiError('invalid');
  return body;
}

export async function handleApi(request, bindings, options = {}) {
  try {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/$/, '');
    const avatar = /^\/api\/avatar\/(member-[a-f0-9]{40})\.svg$/.exec(path);
    if (avatar) {
      if (request.method !== 'GET') throw new ApiError('method_not_allowed', 405);
      return new Response(createHashAvatar(avatar[1], { namespace: 'swapcircle/users/v1', seedMode: 'raw', size: 128 }), {
        headers: { 'Content-Type': 'image/svg+xml; charset=utf-8', 'Cache-Control': 'public, max-age=31536000, immutable',
          'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; sandbox" }
      });
    }
    if (path.startsWith('/api/media/')) {
      if (request.method !== 'GET') throw new ApiError('method_not_allowed', 405);
      return await mediaResponse(path, bindings.BUCKET);
    }
    const isState = path === '/api/state';
    const isRegister = path === '/api/auth/profile';
    const isProfile = path === '/api/profile';
    const isAction = path === '/api/action';
    if (!isState && !isRegister && !isProfile && !isAction) throw new ApiError('not_found', 404);
    if ((isState && request.method !== 'GET') || (!isState && request.method !== 'POST')) throw new ApiError('method_not_allowed', 405);
    const service = new SwapService(new SwapRepository(bindings.DB, options.now), bindings.BUCKET, options.now);
    if (isState) return json(await service.state(readSitesIdentity(request), url.searchParams.get('version')));

    // No action body, image or state command is processed before identity and
    // explicit registration have both been verified on the server.
    const identity = requireSitesIdentity(request);
    if (!isRegister) await service.registeredProfile(identity);
    requireSameOrigin(request);
    const body = await readJson(request, isAction ? ACTION_BODY_LIMIT : PROFILE_BODY_LIMIT);
    if (isRegister) return json(await service.register(identity, body));
    if (isProfile) return json(await service.updateProfile(identity, body));
    return json(await service.action(identity, body));
  } catch (error) {
    if (error instanceof ApiError) return json({ error: error.code }, error.status);
    // Never serialize database details, identity headers or request content.
    console.error('SwapCircle API failure', error?.name || 'Error');
    return json({ error: 'service_unavailable' }, 503);
  }
}
