import { Spin } from 'antd';
import React, { ComponentType, useEffect, useMemo, useState } from 'react';
import type { PublicLoginScreen } from '../../common/constants';
import { resolveImageUrl } from '../templates/kit';
import type { TemplateRegistry } from '../templates/registry';
import type { AuthPage, TemplateSlots } from '../templates/types';
import { LoginScreenView } from './LoginScreenView';

export interface LoginScreenLayoutProps {
  /** Resolves to the published design. Cached by the plugin, so moving between sign-in and sign-up does not refetch. */
  load(): Promise<PublicLoginScreen>;
  registry: TemplateRegistry;
  apiBase: string;
  slots: TemplateSlots;
  page: AuthPage;
  systemLogoUrl?: string;
  systemTitle?: string;
  /** The layout this plugin replaced. Shown when no design is published, or when loading the design fails. */
  Fallback: ComponentType;
}

/**
 * Replacement for plugin-auth's `auth` layout route. It only arranges the page around plugin-auth's own forms (passed in
 * as `slots.form`), so every authenticator, redirect and token flow keeps working unchanged.
 */
export function LoginScreenLayout(props: LoginScreenLayoutProps) {
  const { load, registry, apiBase, Fallback } = props;
  const [state, setState] = useState<{ status: 'loading' | 'ready' | 'fallback'; config?: PublicLoginScreen }>({
    status: 'loading',
  });

  useEffect(() => {
    let active = true;
    load()
      .then((config) => {
        if (active) {
          setState({ status: config?.enabled && config.template ? 'ready' : 'fallback', config });
        }
      })
      .catch((error: unknown) => {
        console.warn('[login-screen] Falling back to the default sign-in layout:', error);
        if (active) {
          setState({ status: 'fallback' });
        }
      });
    return () => {
      active = false;
    };
  }, [load]);

  const env = useMemo(
    () => ({
      resolveImage: (ref: Parameters<typeof resolveImageUrl>[0]) => resolveImageUrl(ref, apiBase),
      systemLogoUrl: props.systemLogoUrl,
      systemTitle: props.systemTitle,
    }),
    [apiBase, props.systemLogoUrl, props.systemTitle],
  );

  if (state.status === 'loading') {
    return (
      <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}>
        <Spin />
      </div>
    );
  }
  const template = state.status === 'ready' ? registry.get(state.config.template) : undefined;
  if (!template) {
    return <Fallback />;
  }
  return (
    <LoginScreenView
      template={template}
      values={state.config.values}
      slots={props.slots}
      env={env}
      customCss={state.config.customCss}
      page={props.page}
    />
  );
}
