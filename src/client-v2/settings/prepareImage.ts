import { MAX_ICON_SIDE, MAX_IMAGE_BYTES, MAX_IMAGE_SIDE } from '../../common/constants';

export interface PreparedImage {
  mimetype: string;
  /** Base64 without the `data:` prefix. */
  data: string;
  width?: number;
  height?: number;
}

export class ImageTooLargeError extends Error {}

function readAsBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).replace(/^data:[^,]*,/, ''));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('This file could not be read as an image'));
    };
    img.src = url;
  });
}

function toBlob(canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}

/**
 * Shrinks a picked image in the browser before upload: scaled to fit `MAX_IMAGE_SIDE` (or `MAX_ICON_SIDE` for logos and
 * avatars) and re-encoded as WebP, lowering quality until it fits the size limit.
 * SVG is uploaded as it is; the server checks it.
 */
export async function prepareImage(file: File, kind: 'icon' | 'photo'): Promise<PreparedImage> {
  if (file.type === 'image/svg+xml') {
    if (file.size > MAX_IMAGE_BYTES) {
      throw new ImageTooLargeError();
    }
    return { mimetype: 'image/svg+xml', data: await readAsBase64(file) };
  }
  const img = await loadImage(file);
  const maxSide = kind === 'icon' ? MAX_ICON_SIDE : MAX_IMAGE_SIDE;
  const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
  const width = Math.max(1, Math.round(img.naturalWidth * scale));
  const height = Math.max(1, Math.round(img.naturalHeight * scale));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) {
    throw new Error('This browser cannot process images');
  }
  context.drawImage(img, 0, 0, width, height);
  const qualities = [0.86, 0.75, 0.62, 0.5];
  // Browsers that cannot write WebP silently return PNG instead; then photos use JPEG and logos keep PNG (transparency).
  const probe = await toBlob(canvas, 'image/webp', qualities[0]);
  const type = probe?.type === 'image/webp' ? 'image/webp' : kind === 'photo' ? 'image/jpeg' : 'image/png';
  for (const quality of type === 'image/png' ? [1] : qualities) {
    const blob = type === 'image/webp' && quality === qualities[0] ? probe : await toBlob(canvas, type, quality);
    if (blob && blob.type === type && blob.size <= MAX_IMAGE_BYTES) {
      return { mimetype: type, data: await readAsBase64(blob), width, height };
    }
  }
  throw new ImageTooLargeError();
}
