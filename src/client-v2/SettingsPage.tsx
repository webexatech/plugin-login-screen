import { useApp, usePlugin, useSystemSettings } from '@nocobase/client-v2';
import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import PluginLoginScreenClientV2 from './plugin';
import { LoginScreenSettings } from './settings/LoginScreenSettings';
import { signInPath, SettingsServices } from './settings/services';

/** Settings page for the v2 client. */
const SettingsPage: React.FC = () => {
  const app = useApp();
  const plugin = usePlugin(PluginLoginScreenClientV2);
  const { data } = useSystemSettings() || {};
  const settings = (data as { data?: { title?: string; logo?: { url?: string } } } | undefined)?.data;
  const { t } = useTranslation('lm-collections');
  const services = useMemo<SettingsServices>(
    () => ({
      request: (config) => app.apiClient.request(config),
      apiBase: String(app.apiClient.axios.defaults.baseURL || '/api/'),
      signInPath: signInPath(app.router.getBasename()),
      systemLogoUrl: settings?.logo?.url,
      systemTitle: settings?.title ? t(settings.title) : undefined,
      onSaved: () => plugin.publicConfig.invalidate(),
    }),
    [app, plugin, settings?.logo?.url, settings?.title, t],
  );
  return <LoginScreenSettings services={services} registry={plugin.templates} />;
};

export default SettingsPage;
