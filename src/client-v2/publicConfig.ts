import type { PublicLoginScreen } from '../common/constants';
import { RESOURCE } from '../common/constants';

type Request = (config: { url: string }) => Promise<unknown>;

/**
 * Loads the published design once per page load and shares it between the sign-in, sign-up and password pages. Saving in
 * the settings clears it, so the next visit to the sign-in page shows the new design.
 */
export class PublicConfigStore {
  private pending: Promise<PublicLoginScreen> | null = null;

  constructor(private readonly request: Request) {}

  load = (): Promise<PublicLoginScreen> => {
    if (!this.pending) {
      this.pending = this.request({ url: `${RESOURCE}:get` })
        .then((response) => (response as { data?: { data?: PublicLoginScreen } })?.data?.data || { enabled: false })
        .catch((error: unknown) => {
          this.pending = null;
          throw error;
        });
    }
    return this.pending;
  };

  invalidate = () => {
    this.pending = null;
  };
}
