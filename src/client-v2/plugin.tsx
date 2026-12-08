import type { Application } from '@nocobase/client-v2';
import { Plugin } from '@nocobase/client-v2';
import type { RouteType } from '@nocobase/client-v2';
import { ACL_SNIPPET, SETTINGS_KEY } from '../common/constants';
import { NAMESPACE } from './locale';
import { PublicConfigStore } from './publicConfig';
import { createTemplateRegistry } from './templates/registry';

const AUTH_PLUGIN_NAMES = ['auth', '@nocobase/plugin-auth'];

export class PluginLoginScreenClientV2 extends Plugin<Record<string, never>, Application> {
  /** Login screen templates. Other plugins add theirs with `templates.register(template.key, template)`. */
  readonly templates = createTemplateRegistry();
  publicConfig: PublicConfigStore;
  /** The `auth` layout route this plugin replaced; shown when no design is published. */
  originalAuthRoute: RouteType | undefined;

  async load() {
    const t = (key: string) => this.t(key, { ns: NAMESPACE }) as unknown as string;
    this.publicConfig = new PublicConfigStore((config) => this.app.apiClient.request(config));

    this.replaceAuthLayout();
    // plugin-auth normally loads first; if it loads after this plugin, it re-registers its layout, so take over again.
    AUTH_PLUGIN_NAMES.forEach((name) =>
      this.app.eventBus.addEventListener(`plugin:${name}:loaded`, () => this.replaceAuthLayout()),
    );

    const title = t('Login screen');
    this.pluginSettingsManager.addMenuItem({
      key: SETTINGS_KEY,
      title,
      icon: 'LoginOutlined',
      aclSnippet: ACL_SNIPPET,
    });
    this.pluginSettingsManager.addPageTabItem({
      menuKey: SETTINGS_KEY,
      key: 'index',
      title,
      componentLoader: () => import('./SettingsPage'),
    });
  }

  private replaceAuthLayout() {
    const current = this.router.get('auth');
    if (current?.componentLoader === loadLayout) {
      return;
    }
    this.originalAuthRoute = current;
    const {
      id: _id,
      handle: _handle,
      Component: _component,
      componentLoader: _loader,
      ...rest
    } = (current || {}) as RouteType & {
      id?: string;
      handle?: unknown;
    };
    this.router.add('auth', { ...rest, componentLoader: loadLayout });
  }
}

function loadLayout() {
  return import('./runtime/V2Layout');
}

export default PluginLoginScreenClientV2;
