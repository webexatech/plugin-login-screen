import { css } from '@emotion/css';
import { theme } from 'antd';
import React from 'react';
import { useT } from '../locale';
import { mountainsArt } from './art';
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
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
  min-height: var(--nb-ls-min-height, 100vh);
  &.is-right {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr);
  }
  &.is-right .nb-login-split__media {
    order: 2;
  }
  .nb-login-split__media {
    position: relative;
    display: flex;
    align-items: flex-end;
    padding: 48px;
    color: #fff;
    overflow: hidden;
  }
  .nb-login-split__overlay {
    position: absolute;
    inset: 0;
  }
  .nb-login-split__quote {
    position: relative;
    margin: 0;
    max-width: 520px;
  }
  .nb-login-split__quote p {
    margin: 0;
    font-size: 24px;
    line-height: 1.4;
    font-weight: 600;
  }
  .nb-login-split__quote cite {
    display: block;
    margin-top: 12px;
    font-style: normal;
    opacity: 0.85;
  }
  .nb-login-split__side {
    position: relative;
    display: flex;
    flex-direction: column;
    padding: 32px 48px 24px;
  }
  .nb-login-split__body {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 28px;
    width: 100%;
    max-width: 380px;
    margin: 0 auto;
    padding: 32px 0;
  }
  @container ${NARROW} {
    grid-template-columns: 1fr !important;
    .nb-login-split__media {
      order: 0 !important;
      min-height: 160px;
      padding: 0;
    }
    .nb-login-split__quote {
      display: none;
    }
    .nb-login-split__side {
      padding: 24px 20px;
    }
  }
`;

function SplitHero({ values, slots }: TemplateProps) {
  const t = useT();
  const { token } = theme.useToken();
  const ref = image(values, 'heroImage');
  const url = useImageUrl(ref);
  const overlay = safeColor(values.overlayColor, '#1e1b4b');
  const opacity = Math.min(Math.max(num(values, 'overlayOpacity', 35), 0), 90) / 100;
  const quote = str(values, 'quote');
  const author = str(values, 'quoteAuthor');
  return (
    <Screen template="splitHero" style={{ background: token.colorBgContainer }}>
      <div className={`${layout} ${str(values, 'imageSide') === 'right' ? 'is-right' : ''}`}>
        <div
          className="nb-login-split__media nb-login-screen__panel"
          role={ref?.alt ? 'img' : undefined}
          aria-label={ref?.alt || undefined}
          style={{ background: backgroundWith(url, '#312e81') }}
        >
          <div
            className="nb-login-split__overlay"
            aria-hidden="true"
            style={{
              background: `linear-gradient(to top, ${overlay}, transparent 75%)`,
              opacity: Math.max(opacity, 0.15),
            }}
          />
          <div
            className="nb-login-split__overlay"
            aria-hidden="true"
            style={{ background: overlay, opacity: opacity / 2 }}
          />
          {quote ? (
            <figure className="nb-login-split__quote">
              <blockquote style={{ margin: 0 }}>
                <p>{quote}</p>
              </blockquote>
              {author ? <cite>{author}</cite> : null}
            </figure>
          ) : null}
        </div>
        <div className="nb-login-split__side">
          <LanguageCorner values={values} slots={slots} />
          <header>
            <Logo values={values} />
          </header>
          <main className="nb-login-split__body">
            <Heading values={values} align="left" />
            <FormArea style={{ maxWidth: 'none' }}>{slots.form}</FormArea>
          </main>
          <Footer values={values} slots={slots} align="left" linksLabel={t('Footer links')} />
        </div>
      </div>
    </Screen>
  );
}

export const splitHeroTemplate: LoginTemplate = {
  key: 'splitHero',
  title: 'Split Hero',
  description:
    'A large image on one side with an optional quote, and the sign-in form on the other. The classic SaaS look.',
  bestFor: 'Customer portals, SaaS products and brands with strong photography',
  fields: [
    logoField,
    logoHeightField,
    headlineField,
    subheadingField,
    { name: 'heroImage', type: 'image', label: 'Hero image', group: 'images', imageKind: 'photo', required: true },
    {
      name: 'imageSide',
      type: 'select',
      label: 'Image side',
      group: 'layout',
      options: [
        { label: 'Left', value: 'left' },
        { label: 'Right', value: 'right' },
      ],
    },
    { name: 'overlayColor', type: 'color', label: 'Overlay colour', group: 'colors' },
    {
      name: 'overlayOpacity',
      type: 'slider',
      label: 'Overlay strength',
      group: 'colors',
      min: 0,
      max: 90,
      step: 5,
      unit: '%',
    },
    { name: 'quote', type: 'textarea', label: 'Quote on image', group: 'content', maxLength: 200 },
    { name: 'quoteAuthor', type: 'text', label: 'Quote author', group: 'content', maxLength: 80 },
    primaryColorField,
    colorModeField,
    ...footerFields,
    ...displayFields,
  ],
  defaults: {
    ...commonDefaults,
    headline: 'Welcome back',
    subheading: 'Sign in to your account to continue',
    heroImage: { url: mountainsArt, alt: '' },
    imageSide: 'left',
    overlayColor: '#1e1b4b',
    overlayOpacity: 35,
    quote: 'Everything your team needs, in one place.',
    quoteAuthor: '',
  },
  Component: SplitHero,
};
