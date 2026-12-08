import { css } from '@emotion/css';
import { theme } from 'antd';
import React from 'react';
import { useT } from '../locale';
import { avatarArt } from './art';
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
  FormArea,
  Footer,
  Heading,
  image,
  LanguageCorner,
  list,
  Logo,
  NARROW,
  safeColor,
  Screen,
  str,
  useImageUrl,
} from './kit';
import type { LoginTemplate, TemplateProps } from './types';

const layout = css`
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  min-height: var(--nb-ls-min-height, 100vh);
  &.is-right .nb-login-brand__panel {
    order: 2;
  }
  .nb-login-brand__panel {
    display: flex;
    flex-direction: column;
    gap: 40px;
    padding: 48px 56px;
  }
  .nb-login-brand__features {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 20px;
  }
  .nb-login-brand__features li {
    display: grid;
    grid-template-columns: 28px 1fr;
    gap: 12px;
  }
  .nb-login-brand__check {
    width: 28px;
    height: 28px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    font-weight: 700;
  }
  .nb-login-brand__testimonial {
    margin: auto 0 0;
    padding: 24px;
    border-radius: 16px;
  }
  .nb-login-brand__form-side {
    position: relative;
    display: flex;
    flex-direction: column;
    padding: 32px 48px 24px;
  }
  .nb-login-brand__body {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 28px;
    width: 100%;
    max-width: 380px;
    margin: 0 auto;
  }
  @container ${NARROW} {
    grid-template-columns: 1fr;
    .nb-login-brand__panel {
      order: 0 !important;
      padding: 24px 20px;
      gap: 16px;
    }
    .nb-login-brand__features,
    .nb-login-brand__testimonial {
      display: none;
    }
    .nb-login-brand__form-side {
      padding: 24px 20px;
    }
  }
`;

interface Feature extends Record<string, unknown> {
  title?: string;
  text?: string;
}

function BrandPanel({ values, slots, page }: TemplateProps) {
  const t = useT();
  const { token } = theme.useToken();
  const panel = safeColor(values.panelColor, '#4f46e5');
  const ink = safeColor(values.panelTextColor, '#ffffff');
  const features = list<Feature>(values, 'features').filter((item) => item.title || item.text);
  const quote = str(values, 'testimonialQuote');
  const avatarRef = image(values, 'testimonialAvatar');
  const avatar = useImageUrl(avatarRef);
  return (
    <Screen template="brandPanel" style={{ background: token.colorBgContainer }}>
      <div className={`${layout} ${str(values, 'panelSide') === 'right' ? 'is-right' : ''}`}>
        <aside className="nb-login-brand__panel nb-login-screen__panel" style={{ background: panel, color: ink }}>
          <Logo values={values} />
          <Heading values={values} align="left" color={ink} mutedColor={ink} size={34} />
          {features.length ? (
            <ul className="nb-login-brand__features">
              {features.map((feature, index) => (
                <li key={index}>
                  <span
                    className="nb-login-brand__check"
                    aria-hidden="true"
                    style={{ background: `color-mix(in srgb, ${ink} 18%, transparent)` }}
                  >
                    ✓
                  </span>
                  <div>
                    {feature.title ? <strong style={{ display: 'block', fontSize: 16 }}>{feature.title}</strong> : null}
                    {feature.text ? <span style={{ opacity: 0.85, fontSize: 14 }}>{feature.text}</span> : null}
                  </div>
                </li>
              ))}
            </ul>
          ) : null}
          {quote ? (
            <figure
              className="nb-login-brand__testimonial"
              style={{ background: `color-mix(in srgb, ${ink} 12%, transparent)` }}
            >
              <blockquote style={{ margin: 0, fontSize: 16, lineHeight: 1.55 }}>“{quote}”</blockquote>
              <figcaption style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 16 }}>
                {avatar ? (
                  <img
                    src={avatar}
                    alt={avatarRef?.alt || ''}
                    width={40}
                    height={40}
                    style={{ borderRadius: '50%', objectFit: 'cover' }}
                  />
                ) : null}
                <span>
                  <strong style={{ display: 'block' }}>{str(values, 'testimonialName')}</strong>
                  <span style={{ opacity: 0.8, fontSize: 13 }}>{str(values, 'testimonialRole')}</span>
                </span>
              </figcaption>
            </figure>
          ) : null}
        </aside>
        <div className="nb-login-brand__form-side">
          <LanguageCorner values={values} slots={slots} />
          <main className="nb-login-brand__body">
            {page === 'signin' ? (
              <div>
                <h2 style={{ margin: 0, fontSize: 24, color: token.colorTextHeading }}>
                  {str(values, 'formTitle') || t('Sign in')}
                </h2>
                {str(values, 'formSubtitle') ? (
                  <p style={{ margin: '6px 0 0', color: token.colorTextSecondary }}>{str(values, 'formSubtitle')}</p>
                ) : null}
              </div>
            ) : null}
            <FormArea style={{ maxWidth: 'none' }}>{slots.form}</FormArea>
          </main>
          <Footer values={values} slots={slots} linksLabel={t('Footer links')} />
        </div>
      </div>
    </Screen>
  );
}

export const brandPanelTemplate: LoginTemplate = {
  key: 'brandPanel',
  title: 'Brand Panel',
  description:
    'A solid brand-colour panel with your headline, key selling points and a testimonial, beside a clean form.',
  bestFor: 'Customer portals and SaaS products that want to remind people why they use you',
  fields: [
    logoField,
    logoHeightField,
    headlineField,
    subheadingField,
    {
      name: 'formTitle',
      type: 'text',
      label: 'Form title',
      group: 'content',
      maxLength: 60,
      help: 'Shown on the sign-in page only. Leave empty for "Sign in"',
    },
    {
      name: 'formSubtitle',
      type: 'text',
      label: 'Form subtitle',
      group: 'content',
      maxLength: 120,
      help: 'Shown on the sign-in page only',
    },
    { name: 'panelColor', type: 'color', label: 'Panel colour', group: 'colors', required: true },
    { name: 'panelTextColor', type: 'color', label: 'Panel text colour', group: 'colors' },
    {
      name: 'panelSide',
      type: 'select',
      label: 'Panel side',
      group: 'layout',
      options: [
        { label: 'Left', value: 'left' },
        { label: 'Right', value: 'right' },
      ],
    },
    {
      name: 'features',
      type: 'list',
      label: 'Selling points',
      group: 'content',
      itemLabel: 'Point',
      maxItems: 4,
      itemFields: [
        { name: 'title', type: 'text', label: 'Title', group: 'content', maxLength: 60 },
        { name: 'text', type: 'text', label: 'Text', group: 'content', maxLength: 140 },
      ],
    },
    { name: 'testimonialQuote', type: 'textarea', label: 'Testimonial', group: 'content', maxLength: 280 },
    { name: 'testimonialName', type: 'text', label: 'Testimonial name', group: 'content', maxLength: 60 },
    { name: 'testimonialRole', type: 'text', label: 'Testimonial role', group: 'content', maxLength: 80 },
    { name: 'testimonialAvatar', type: 'image', label: 'Testimonial photo', group: 'images', imageKind: 'icon' },
    primaryColorField,
    colorModeField,
    ...footerFields,
    ...displayFields,
  ],
  contrastPairs: [{ foreground: 'panelTextColor', background: 'panelColor' }],
  defaults: {
    ...commonDefaults,
    headline: 'Run your business from one place',
    subheading: 'Data, workflows and approvals your whole team can rely on.',
    formTitle: '',
    formSubtitle: 'Welcome back! Please enter your details.',
    panelColor: '#4f46e5',
    panelTextColor: '#ffffff',
    panelSide: 'left',
    features: [
      { title: 'Everything in one place', text: 'Records, files and tasks together.' },
      { title: 'Secure by default', text: 'Roles and permissions for every team.' },
      { title: 'Works on any device', text: 'Desktop, tablet and phone.' },
    ],
    testimonialQuote: 'We replaced five spreadsheets and two tools in the first month.',
    testimonialName: 'Operations lead',
    testimonialRole: 'Customer',
    testimonialAvatar: { url: avatarArt, alt: '' },
  },
  Component: BrandPanel,
};
