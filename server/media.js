import { ApiError } from './errors.js';

const TYPES = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };
const MEDIA_PATH = /^\/api\/media\/([a-f0-9]{64})\.(jpg|png|webp)$/;
const MAX_IMAGE_BYTES = 1_875_000;

function decodeImage(value) {
  const match = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(value);
  if (!match || match[2].length % 4 !== 0) throw new ApiError('image_format');
  let binary;
  try { binary = atob(match[2]); } catch { throw new ApiError('image_format'); }
  if (!binary.length || binary.length > MAX_IMAGE_BYTES) throw new ApiError('image_size', 413);
  const bytes = Uint8Array.from(binary, char => char.charCodeAt(0));
  const starts = signature => signature.every((byte, index) => bytes[index] === byte);
  const type = match[1];
  const valid = type === 'jpeg' ? starts([0xff, 0xd8, 0xff])
    : type === 'png' ? starts([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
      : starts([0x52, 0x49, 0x46, 0x46]) && [0x57, 0x45, 0x42, 0x50].every((byte, index) => bytes[index + 8] === byte);
  if (!valid) throw new ApiError('image_format');
  return { bytes, extension: type === 'jpeg' ? 'jpg' : type };
}

export async function storeCommandPhotos(command, bucket, { persist = true } = {}) {
  if (command.type !== 'create' && command.type !== 'edit') return command;
  if (!Array.isArray(command.item.imageUrls) || command.item.imageUrls.length < 1 || command.item.imageUrls.length > 6 ||
      command.item.imageUrls.some(value => typeof value !== 'string' || value.length > 2_500_000))
    throw new ApiError('invalid');
  // Validate every photo before uploading any of them. External URLs and SVGs
  // are not accepted; new media is served with a fixed image MIME type.
  const photos = command.item.imageUrls.map(value => {
    if (MEDIA_PATH.test(value)) return { url: value };
    if (typeof value !== 'string' || !value.startsWith('data:')) throw new ApiError('image_format');
    return decodeImage(value);
  });
  if (persist && photos.some(photo => photo.bytes) && !bucket?.put) throw new ApiError('media_unavailable', 503);
  const imageUrls = await Promise.all(photos.map(async photo => {
    if (photo.url) return photo.url;
    const digest = await crypto.subtle.digest('SHA-256', photo.bytes);
    const hash = [...new Uint8Array(digest)].map(byte => byte.toString(16).padStart(2, '0')).join('');
    const filename = `${hash}.${photo.extension}`;
    // Content-addressed keys make retries safe and deduplicate identical files.
    if (persist) await bucket.put(`photos/${filename}`, photo.bytes, { httpMetadata: { contentType: TYPES[photo.extension] } });
    return `/api/media/${filename}`;
  }));
  return { ...command, item: { ...command.item, imageUrls } };
}

export async function mediaResponse(path, bucket) {
  const match = MEDIA_PATH.exec(path);
  if (!match) throw new ApiError('not_found', 404);
  if (!bucket?.get) throw new ApiError('media_unavailable', 503);
  const object = await bucket.get(`photos/${match[1]}.${match[2]}`);
  if (!object) throw new ApiError('not_found', 404);
  const headers = new Headers({
    'Content-Type': TYPES[match[2]],
    'Cache-Control': 'public, max-age=31536000, immutable',
    'X-Content-Type-Options': 'nosniff',
    'Content-Security-Policy': "default-src 'none'; sandbox",
    'Cross-Origin-Resource-Policy': 'same-origin',
  });
  if (object.httpEtag) headers.set('ETag', object.httpEtag);
  return new Response(object.body, { headers });
}
