import { PoweredBy, SwitchLanguage, useApp, usePlugin, useSystemSettings } from '@nocobase/client-v2';
import * as authClient from '@nocobase/plugin-auth/client-v2';
import { Spin } from 'antd';
import React, { PropsWithChildren, ComponentType, lazy, Suspense, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Outlet, useLocation } from 'react-router-dom';
import PluginLoginScreenClientV2 from '../plugin';
import { LoginScreenLayout } from './LoginScreenLayout';
import { authPageFromPath } from './LoginScreenView';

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

/** The `auth` layout for the v2 client (`/v2/signin`, `/v2/signup`, …). */
export default function V2Layout() {
  const app = useApp();
  const plugin = usePlugin(PluginLoginScreenClientV2);
  const { data } = useSystemSettings() || {};
  const settings = (data as { data?: SystemSettingsData } | undefined)?.data;
  const { t } = useTranslation('lm-collections');
  const { pathname } = useLocation();

  const Fallback = useMemo<ComponentType>(() => {
    const original = plugin.originalAuthRoute;
    if (original?.componentLoader) {
      const Lazy = lazy(async () => {
        const loaded = await original.componentLoader();
        const component = (loaded as { default?: ComponentType }).default ?? (loaded as unknown as ComponentType);
        return { default: component };
      });
      return function OriginalLayout() {
        return (
          <Suspense fallback={<Spin />}>
            <Lazy />
          </Suspense>
        );
      };
    }
    return function OriginalLayout() {
      return <>{original?.Component ? app.renderComponent(original.Component) : <Outlet />}</>;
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
