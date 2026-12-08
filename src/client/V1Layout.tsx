import { PoweredBy, SwitchLanguage, useApp, usePlugin, useSystemSettings } from '@nocobase/client';
import * as authClient from '@nocobase/plugin-auth/client';
import React, { ComponentType, PropsWithChildren, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Outlet, useLocation } from 'react-router-dom';
// The v1 client may import from the v2 client (never the other way round).
import { LoginScreenLayout } from '../client-v2/runtime/LoginScreenLayout';
import { authPageFromPath } from '../client-v2/runtime/LoginScreenView';
import PluginLoginScreenClient from './plugin';

/**
 * plugin-auth exports this provider by name, but its published type declarations are not always built, in which case
 * TypeScript only sees a default export. Name the one export used here, with its real props.
 */
const { AuthenticatorsContextProvider } = authClient as unknown as {
  AuthenticatorsContextProvider: ComponentType<PropsWithChildren>;
};

interface SystemSettingsData {
  title?: string;
  logo?: { url?: string };
}

/** The `auth` layout for the v1 client (`/signin`, `/signup`, `/forgot-password`, `/reset-password`). */
export function V1Layout() {
  const app = useApp();
  const plugin = usePlugin(PluginLoginScreenClient);
  const { data } = useSystemSettings() || {};
  const settings = (data as { data?: SystemSettingsData } | undefined)?.data;
  const { t } = useTranslation('lm-collections');
  const { pathname } = useLocation();

  const Fallback = useMemo(() => {
    const original = plugin.originalAuthLayout;
    return function OriginalLayout() {
      return <>{original ? app.renderComponent(original) : <Outlet />}</>;
    };
  }, [app, plugin]);

  const slots = useMemo(
    () => ({
      form: (
        <AuthenticatorsContextProvider>
          <Outlet />
        </AuthenticatorsContextProvider>
      ),
      languageSwitcher: <SwitchLanguage />,
      poweredBy: <PoweredBy />,
    }),
    [],
  );

  return (
    <LoginScreenLayout
      load={plugin.publicConfig.load}
      registry={plugin.templates}
      apiBase={String(app.apiClient.axios.defaults.baseURL || '/api/')}
      slots={slots}
      page={authPageFromPath(pathname)}
      systemLogoUrl={settings?.logo?.url}
      systemTitle={settings?.title ? t(settings.title) : undefined}
      Fallback={Fallback}
    />
  );
}
