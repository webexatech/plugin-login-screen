import { css } from '@emotion/css';
import { theme } from 'antd';
import React from 'react';
import { useT } from '../locale';
import {
  colorModeField,
  commonDefaults,
  displayFields,
  footerFields,
  headlineField,
  logoField,
  logoHeightField,
  primaryColorField,
  subheadingField,
} from './fields';
import { bool, FormArea, Footer, Heading, LanguageCorner, Logo, NARROW, safeColor, Screen, str } from './kit';
import type { LoginTemplate, TemplateProps } from './types';

const layout = css`
  min-height: var(--nb-ls-min-height, 100vh);
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 12vh 24px 24px;
  gap: 28px;
  .nb-login-minimal__card {
    width: 100%;
    max-width: 420px;
    border-radius: 16px;
    padding: 32px;
  }
  .nb-login-screen__footer {
    margin-top: auto;
    padding-top: 24px;
  }
  @container ${NARROW} {
    padding-top: 56px;
    .nb-login-minimal__card {
      padding: 24px 20px;
      box-shadow: none !important;
    }
  }
`;

function patternFor(kind: string, ink: string): string | undefined {
  switch (kind) {
    case 'dots':
      return `radial-gradient(${ink} 1.2px, transparent 1.2px) 0 0 / 22px 22px`;
    case 'grid':
      return `linear-gradient(${ink} 1px, transparent 1px) 0 0 / 32px 32px, linear-gradient(90deg, ${ink} 1px, transparent 1px) 0 0 / 32px 32px`;
    case 'waves':
      return `radial-gradient(120% 60% at 50% 0%, ${ink} 0%, transparent 70%), radial-gradient(90% 50% at 100% 100%, ${ink} 0%, transparent 60%)`;
    default:
      return undefined;
  }
}

function Minimal({ values, slots }: TemplateProps) {
  const t = useT();
  const { token } = theme.useToken();
  const base = safeColor(values.backgroundColor, token.colorBgLayout);
  const pattern = patternFor(str(values, 'background', 'dots'), token.colorFillSecondary);
  return (
    <Screen template="minimal" style={{ background: pattern ? `${pattern}, ${base}` : base }}>
      <LanguageCorner values={values} slots={slots} />
      <main className={layout}>
        <Logo values={values} />
        <Heading values={values} />
        <div
          className="nb-login-minimal__card nb-login-screen__panel"
          style={{
            background: token.colorBgContainer,
            border: `1px solid ${token.colorBorderSecondary}`,
            boxShadow: bool(values, 'cardShadow', true) ? token.boxShadowSecondary : 'none',
          }}
        >
          <FormArea style={{ maxWidth: 'none' }}>{slots.form}</FormArea>
        </div>
        <Footer values={values} slots={slots} linksLabel={t('Footer links')} />
      </main>
    </Screen>
  );
}

export const minimalTemplate: LoginTemplate = {
  key: 'minimal',
  title: 'Minimal Centered',
  description:
    'A clean, centred card on a calm background with an optional subtle pattern. A polished version of the standard page.',
  bestFor: 'Internal tools and any app that wants a tidy, neutral look',
  fields: [
    logoField,
    logoHeightField,
    headlineField,
    subheadingField,
    {
      name: 'background',
      type: 'select',
      label: 'Background pattern',
      group: 'layout',
      options: [
        { label: 'Plain', value: 'plain' },
        { label: 'Dots', value: 'dots' },
        { label: 'Grid', value: 'grid' },
        { label: 'Waves', value: 'waves' },
      ],
    },
    {
      name: 'backgroundColor',
      type: 'color',
      label: 'Background colour',
      group: 'colors',
      help: 'Leave empty to follow the colour mode',
    },
    { name: 'cardShadow', type: 'switch', label: 'Card shadow', group: 'layout' },
    primaryColorField,
    colorModeField,
    ...footerFields,
    ...displayFields,
  ],
  defaults: {
    ...commonDefaults,
    subheading: 'Sign in to continue',
    background: 'dots',
    backgroundColor: '',
    cardShadow: true,
  },
  Component: Minimal,
};
