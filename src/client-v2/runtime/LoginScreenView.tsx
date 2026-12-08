import { ConfigProvider, theme } from 'antd';
import React, { useMemo } from 'react';
import type { TemplateValues } from '../../common/constants';
import { LoginScreenEnv, LoginScreenEnvContext, safeColor, str } from '../templates/kit';
import type { AuthPage, LoginTemplate, TemplateSlots } from '../templates/types';

export interface LoginScreenViewProps {
  template: LoginTemplate;
  values: TemplateValues;
  slots: TemplateSlots;
  env: LoginScreenEnv;
  customCss?: string;
  page?: AuthPage;
}

/** The auth page for a router pathname such as `/v2/signup`. */
export function authPageFromPath(pathname: string): AuthPage {
  const last = pathname.replace(/\/+$/, '').split('/').pop();
  return last === 'signin' || last === 'signup' || last === 'forgot-password' || last === 'reset-password'
    ? last
    : 'other';
}

/** Saved values over the template's defaults, so fields added in later versions still have a value. */
export function withDefaults(template: LoginTemplate, values: TemplateValues | undefined): TemplateValues {
  return { ...template.defaults, ...(values || {}) };
}

/** Renders a template with its colour mode and primary colour applied to everything inside, including the auth forms. */
export function LoginScreenView(props: LoginScreenViewProps) {
  const values = useMemo(() => withDefaults(props.template, props.values), [props.template, props.values]);
  const { Component } = props.template;
  const dark = str(values, 'colorMode') === 'dark';
  const primary = safeColor(values.primaryColor, '');
  const themeConfig = useMemo(
    () => ({
      algorithm: dark ? theme.darkAlgorithm : theme.defaultAlgorithm,
      token: primary ? { colorPrimary: primary, colorLink: primary } : {},
    }),
    [dark, primary],
  );
  return (
    <ConfigProvider theme={themeConfig}>
      <LoginScreenEnvContext.Provider value={props.env}>
        {props.customCss ? <style data-nb-login-screen="custom-css">{props.customCss}</style> : null}
        <Component values={values} slots={props.slots} page={props.page ?? 'signin'} />
      </LoginScreenEnvContext.Provider>
    </ConfigProvider>
  );
}
