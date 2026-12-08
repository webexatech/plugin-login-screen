import { lazy, Plugin } from '@nocobase/client';
import type { ComponentType } from 'react';
import { ACL_SNIPPET, SETTINGS_KEY } from '../common/constants';
// The v1 client may import from the v2 client (never the other way round).
import { NAMESPACE } from '../client-v2/locale';
import { PublicConfigStore } from '../client-v2/publicConfig';
import { createTemplateRegistry } from '../client-v2/templates/registry';

const { SettingsPage } = lazy(() => import('./SettingsPage'), 'SettingsPage');
const { V1Layout } = lazy(() => import('./V1Layout'), 'V1Layout');

const AUTH_PLUGIN_NAMES = ['auth', '@nocobase/plugin-auth'];

export class PluginLoginScreenClient extends Plugin {
  /** Login screen templates. Other plugins add theirs with `templates.register(template.key, template)`. */
  readonly templates = createTemplateRegistry();
  publicConfig: PublicConfigStore;
  /** The `auth` layout component this plugin replaced (a component or a registered component name). */
  originalAuthLayout: ComponentType | string | undefined;

  async load() {
    const t = (key: string) => this.t(key, { ns: NAMESPACE }) as unknown as string;
    this.publicConfig = new PublicConfigStore((config) => this.app.apiClient.request(config));

    this.replaceAuthLayout();
    // plugin-auth normally loads first; if it loads after this plugin, it re-registers its layout, so take over again.
    AUTH_PLUGIN_NAMES.forEach((name) =>
      this.app.eventBus.addEventListener(`plugin:${name}:loaded`, () => this.replaceAuthLayout()),
    );

    this.app.pluginSettingsManager.add(SETTINGS_KEY, {
      title: t('Login screen'),
      icon: 'LoginOutlined',
      Component: SettingsPage,
      aclSnippet: ACL_SNIPPET,
    });
  }

  private replaceAuthLayout() {
    const current = this.router.get('auth');
    if (current?.Component === V1Layout) {
      return;
    }
    this.originalAuthLayout = current?.Component ?? 'AuthLayout';
    this.router.add('auth', { Component: V1Layout });
  }
}

export default PluginLoginScreenClient;
