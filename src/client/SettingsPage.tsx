import { useApp, usePlugin, useSystemSettings } from '@nocobase/client';
import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
// The v1 client may import from the v2 client (never the other way round).
import { LoginScreenSettings } from '../client-v2/settings/LoginScreenSettings';
import { SettingsServices, signInPath } from '../client-v2/settings/services';
import PluginLoginScreenClient from './plugin';

/** Settings page for the v1 client (`/admin`). */
export const SettingsPage: React.FC = () => {
  const app = useApp();
  const plugin = usePlugin(PluginLoginScreenClient);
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
