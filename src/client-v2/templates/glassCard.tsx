import { css } from '@emotion/css';
import { theme } from 'antd';
import React from 'react';
import { useT } from '../locale';
import { auroraArt } from './art';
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
import {
  backgroundWith,
  FormArea,
  Footer,
  Heading,
  image,
  LanguageCorner,
  Logo,
  NARROW,
  num,
  safeColor,
  Screen,
  str,
  useImageUrl,
} from './kit';
import type { LoginTemplate, TemplateProps } from './types';

const layout = css`
  min-height: var(--nb-ls-min-height, 100vh);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 72px 6vw;
  &.is-left {
    justify-content: flex-start;
  }
  &.is-right {
    justify-content: flex-end;
  }
  .nb-login-glass__card {
    width: 100%;
    max-width: 440px;
    border-radius: 20px;
    padding: 36px 36px 24px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 24px;
  }
  @container ${NARROW} {
    padding: 64px 16px 24px;
    justify-content: center !important;
    .nb-login-glass__card {
      padding: 28px 20px 20px;
    }
  }
`;

function GlassCard({ values, slots }: TemplateProps) {
  const t = useT();
  const { token } = theme.useToken();
  const url = useImageUrl(image(values, 'backgroundImage'));
  const from = safeColor(values.gradientFrom, '#0ea5e9');
  const to = safeColor(values.gradientTo, '#7c3aed');
  const angle = Math.round(num(values, 'gradientAngle', 135));
  const blur = Math.min(Math.max(num(values, 'blur', 16), 0), 40);
  const opacity = Math.min(Math.max(num(values, 'cardOpacity', 72), 30), 100);
  const position = str(values, 'cardPosition', 'center');
  return (
    <Screen
      template="glassCard"
      style={{ background: backgroundWith(url, `linear-gradient(${angle}deg, ${from}, ${to})`) }}
    >
      <LanguageCorner values={values} slots={slots} color="#fff" />
      <main className={`${layout} is-${position}`}>
        <div
          className="nb-login-glass__card nb-login-screen__panel"
          style={{
            background: `color-mix(in srgb, ${token.colorBgContainer} ${opacity}%, transparent)`,
            backdropFilter: `blur(${blur}px) saturate(140%)`,
            WebkitBackdropFilter: `blur(${blur}px) saturate(140%)`,
            border: `1px solid color-mix(in srgb, ${token.colorBgContainer} 60%, transparent)`,
            boxShadow: '0 24px 64px rgba(15, 23, 42, 0.28)',
          }}
        >
          <Logo values={values} />
          <Heading values={values} />
          <FormArea style={{ maxWidth: 'none' }}>{slots.form}</FormArea>
          <Footer values={values} slots={slots} linksLabel={t('Footer links')} />
        </div>
      </main>
    </Screen>
  );
}

export const glassCardTemplate: LoginTemplate = {
  key: 'glassCard',
  title: 'Glass Card',
  description: 'A frosted, see-through card floating over a full-screen photo or colour gradient.',
  bestFor: 'Modern brands, product launches and seasonal or campaign looks',
  fields: [
    logoField,
    logoHeightField,
    headlineField,
    subheadingField,
    {
      name: 'backgroundImage',
      type: 'image',
      label: 'Background image',
      group: 'images',
      imageKind: 'photo',
      help: 'Leave empty to use the gradient below',
    },
    { name: 'gradientFrom', type: 'color', label: 'Gradient start', group: 'colors' },
    { name: 'gradientTo', type: 'color', label: 'Gradient end', group: 'colors' },
    {
      name: 'gradientAngle',
      type: 'slider',
      label: 'Gradient angle',
      group: 'colors',
      min: 0,
      max: 360,
      step: 15,
      unit: '°',
    },
    { name: 'blur', type: 'slider', label: 'Card blur', group: 'layout', min: 0, max: 40, step: 2, unit: 'px' },
    {
      name: 'cardOpacity',
      type: 'slider',
      label: 'Card opacity',
      group: 'layout',
      min: 30,
      max: 100,
      step: 5,
      unit: '%',
    },
    {
      name: 'cardPosition',
      type: 'select',
      label: 'Card position',
      group: 'layout',
      options: [
        { label: 'Left', value: 'left' },
        { label: 'Centre', value: 'center' },
        { label: 'Right', value: 'right' },
      ],
    },
    primaryColorField,
    colorModeField,
    ...footerFields,
    ...displayFields,
  ],
  defaults: {
    ...commonDefaults,
    headline: 'Welcome back',
    subheading: 'Sign in to continue',
    backgroundImage: { url: auroraArt, alt: '' },
    gradientFrom: '#0ea5e9',
    gradientTo: '#7c3aed',
    gradientAngle: 135,
    blur: 16,
    cardOpacity: 72,
    cardPosition: 'center',
  },
  Component: GlassCard,
};
