import type { LoginScreenConfig, UploadedImage } from '../../common/constants';
import { RESOURCE } from '../../common/constants';

/** What the settings page needs from the host app; the v1 and v2 pages each provide it. */
export interface SettingsServices {
  request(config: {
    url: string;
    method?: 'get' | 'post';
    params?: Record<string, unknown>;
    data?: unknown;
  }): Promise<unknown>;
  /** API base for image URLs, e.g. "/api/". */
  apiBase: string;
  /** Path of this runtime's sign-in page, e.g. "/signin" or "/v2/signin". */
  signInPath: string;
  systemLogoUrl?: string;
  systemTitle?: string;
  /** Called after saving, so the running app stops using its cached copy of the published design. */
  onSaved?(): void;
}

/** The sign-in page path under a router basename, e.g. `/v2/` → `/v2/signin`. */
export function signInPath(basename: string | undefined): string {
  return `${(basename || '/').replace(/\/+$/, '')}/signin`;
}

export function unwrap<T>(response: unknown): T {
  return (response as { data?: { data?: T } })?.data?.data as T;
}

export async function fetchConfig(services: SettingsServices): Promise<LoginScreenConfig> {
  return unwrap<LoginScreenConfig>(await services.request({ url: `${RESOURCE}:getConfig` }));
}

export async function saveConfig(services: SettingsServices, config: LoginScreenConfig): Promise<LoginScreenConfig> {
  const saved = unwrap<LoginScreenConfig>(
    await services.request({
      url: `${RESOURCE}:put`,
      method: 'post',
      data: {
        enabled: config.enabled,
        activeTemplate: config.activeTemplate || null,
        values: config.values,
        customCss: config.customCss,
      },
    }),
  );
  services.onSaved?.();
  return saved;
}

export async function uploadImage(
  services: SettingsServices,
  image: { mimetype: string; data: string; width?: number; height?: number },
): Promise<UploadedImage> {
  return unwrap<UploadedImage>(await services.request({ url: `${RESOURCE}:uploadImage`, method: 'post', data: image }));
}

/** The message of a failed API request, for showing to the admin. */
export function errorMessage(error: unknown): string | undefined {
  const response = (error as { response?: { data?: { errors?: Array<{ message?: string }> } } })?.response;
  return response?.data?.errors?.[0]?.message || (error instanceof Error ? error.message : undefined);
}
