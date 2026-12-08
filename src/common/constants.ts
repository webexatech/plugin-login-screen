/** Shared between the server and both client runtimes. Keep this file free of runtime imports. */

export const PLUGIN_PACKAGE = '@webexatech/plugin-login-screen';

export const ACL_SNIPPET = 'pm.login-screen';
export const SETTINGS_KEY = 'login-screen';

export const RESOURCE = 'loginScreen';
export const COLLECTION_CONFIG = 'loginScreenConfig';
export const COLLECTION_IMAGES = 'loginScreenImages';

/** Largest stored image, after the browser has resized and compressed it. */
export const MAX_IMAGE_BYTES = 600 * 1024;
/** Longest side the browser resizes large images (backgrounds, heroes, slides) to. */
export const MAX_IMAGE_SIDE = 1920;
/** Longest side for small images (logos, avatars). */
export const MAX_ICON_SIDE = 512;
export const ALLOWED_IMAGE_TYPES = ['image/webp', 'image/png', 'image/jpeg', 'image/svg+xml'] as const;
export type AllowedImageType = (typeof ALLOWED_IMAGE_TYPES)[number];

export const MAX_CSS_LENGTH = 50_000;
/** Limit on the JSON size of all templates' values together; images are references, so this is generous. */
export const MAX_VALUES_BYTES = 256 * 1024;
/** Images not referenced by any template are deleted on save once they are older than this. */
export const UNUSED_IMAGE_GRACE_MS = 24 * 60 * 60 * 1000;

/**
 * An image picked in a field. Uploaded images carry `imageId` + `hash` and are served by `loginScreen:image`. `url` is
 * only used for the bundled demo artwork in previews (inline `data:` URIs).
 */
export interface ImageRef {
  imageId?: number;
  hash?: string;
  url?: string;
  alt?: string;
}

export type TemplateValues = Record<string, unknown>;

/** What the sign-in page receives from `loginScreen:get`. Public, so it never holds anything an admin did not publish. */
export interface PublicLoginScreen {
  enabled: boolean;
  template?: string;
  values?: TemplateValues;
  customCss?: string;
}

/** The full stored configuration, for the settings page. */
export interface LoginScreenConfig {
  enabled: boolean;
  activeTemplate?: string;
  /** Values per template key, so switching templates keeps what was entered for each. */
  values: Record<string, TemplateValues>;
  customCss: string;
  updatedAt?: string;
}

/** Returned by `loginScreen:uploadImage`. */
export interface UploadedImage {
  imageId: number;
  hash: string;
  width?: number;
  height?: number;
  size: number;
}

export function isImageRef(value: unknown): value is ImageRef {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return false;
  }
  const ref = value as ImageRef;
  return typeof ref.imageId === 'number' || typeof ref.url === 'string';
}

/** Every uploaded image id referenced anywhere inside a values tree. */
export function collectImageIds(value: unknown, into = new Set<number>()): Set<number> {
  if (Array.isArray(value)) {
    value.forEach((item) => collectImageIds(item, into));
  } else if (value && typeof value === 'object') {
    const ref = value as ImageRef;
    if (typeof ref.imageId === 'number') {
      into.add(ref.imageId);
    }
    Object.values(value).forEach((item) => collectImageIds(item, into));
  }
  return into;
}
