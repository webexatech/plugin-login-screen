import crypto from 'crypto';
import { ALLOWED_IMAGE_TYPES, AllowedImageType, MAX_IMAGE_BYTES } from '../common/constants';

/** A problem with an upload, reported to the admin with a translated message. */
export class LoginScreenError extends Error {
  constructor(
    message: string,
    readonly params: Record<string, unknown> = {},
    readonly status = 400,
  ) {
    super(message);
  }
}

/** The image type the bytes really are, or `undefined` when they are none of the allowed types. */
export function sniffImageType(data: Buffer): AllowedImageType | undefined {
  if (data.length >= 8 && data.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) {
    return 'image/png';
  }
  if (data.length >= 3 && data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff) {
    return 'image/jpeg';
  }
  if (data.length >= 12 && data.toString('ascii', 0, 4) === 'RIFF' && data.toString('ascii', 8, 12) === 'WEBP') {
    return 'image/webp';
  }
  // `trimStart` also removes a leading byte-order mark.
  const head = data.subarray(0, 1024).toString('utf8').trimStart();
  if (/^(<\?xml[^>]*>\s*)?(<!--[\s\S]*?-->\s*)*(<!DOCTYPE svg[^>]*>\s*)?<svg[\s>]/i.test(head)) {
    return 'image/svg+xml';
  }
  return undefined;
}

/**
 * SVG can carry scripts. Images are shown through `<img>` (where scripts never run) and served with a sandboxing CSP,
 * but an SVG with active content is still refused outright rather than cleaned, so nothing executable is ever stored.
 */
export function svgHasActiveContent(data: Buffer): boolean {
  const text = data.toString('utf8');
  return (
    /<script[\s>]/i.test(text) ||
    /\son[a-z]+\s*=/i.test(text) ||
    /javascript\s*:/i.test(text) ||
    /<foreignObject[\s>]/i.test(text)
  );
}

export interface CheckedImage {
  data: Buffer;
  mimetype: AllowedImageType;
  hash: string;
}

/** Decodes and checks an upload: allowed type, declared type matches the bytes, size limit, no active SVG content. */
export function checkImage(declaredType: unknown, base64: unknown): CheckedImage {
  if (typeof declaredType !== 'string' || !(ALLOWED_IMAGE_TYPES as readonly string[]).includes(declaredType)) {
    throw new LoginScreenError('Only WebP, PNG, JPEG and SVG images can be used');
  }
  if (typeof base64 !== 'string' || !base64) {
    throw new LoginScreenError('The image is empty');
  }
  const data = Buffer.from(base64.replace(/^data:[^;,]+;base64,/, ''), 'base64');
  if (!data.length) {
    throw new LoginScreenError('The image is empty');
  }
  if (data.length > MAX_IMAGE_BYTES) {
    throw new LoginScreenError('The image is larger than {{limit}} KB, even after resizing', {
      limit: Math.round(MAX_IMAGE_BYTES / 1024),
    });
  }
  const actual = sniffImageType(data);
  if (actual !== declaredType) {
    throw new LoginScreenError('The file is not a valid {{type}} image', { type: declaredType });
  }
  if (actual === 'image/svg+xml' && svgHasActiveContent(data)) {
    throw new LoginScreenError('SVG images with scripts, event handlers or embedded HTML are not allowed');
  }
  return { data, mimetype: actual, hash: crypto.createHash('sha256').update(data).digest('hex') };
}
