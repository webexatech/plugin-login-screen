import { css } from '@emotion/css';
import { theme } from 'antd';
import React from 'react';
import { useT } from '../locale';
import { skylineArt } from './art';
import {
  colorModeField,
  commonDefaults,
  displayFields,
  footerFields,
  headlineField,
  linkListField,
  logoField,
  logoHeightField,
  primaryColorField,
  subheadingField,
} from './fields';
import {
  backgroundWith,
  bool,
  FormArea,
  Footer,
  Heading,
  image,
  LinkItem,
  LinkList,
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
  min-height: var(--nb-ls-min-height, 100vh);
  display: flex;
  flex-direction: column;
  .nb-login-portal__header {
    display: flex;
    align-items: center;
    gap: 16px;
    padding: 12px 32px;
    min-height: 64px;
  }
  .nb-login-portal__header nav {
    margin-left: auto;
  }
  .nb-login-portal__header ul {
    display: flex;
    gap: 20px;
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .nb-login-portal__header a {
    color: inherit;
    text-decoration: none;
    font-weight: 500;
  }
  .nb-login-portal__header a:hover,
  .nb-login-portal__header a:focus-visible {
    text-decoration: underline;
  }
  .nb-login-portal__notice {
    padding: 10px 32px;
    font-size: 14px;
  }
  .nb-login-portal__main {
    flex: 1;
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(320px, 420px);
    gap: 48px;
    align-items: center;
    width: 100%;
    max-width: 1120px;
    margin: 0 auto;
    padding: 48px 32px;
  }
  .nb-login-portal__intro {
    display: flex;
    flex-direction: column;
    gap: 24px;
  }
  .nb-login-portal__illustration {
    border-radius: 16px;
    aspect-ratio: 2 / 1;
  }
  .nb-login-portal__card {
    border-radius: 12px;
    padding: 32px;
  }
  .nb-login-portal__footer {
    padding: 20px 32px;
    display: flex;
    flex-wrap: wrap;
    gap: 12px 48px;
    font-size: 13px;
  }
  .nb-login-portal__footer address {
    font-style: normal;
    white-space: pre-line;
  }
  .nb-login-portal__footer .nb-login-screen__footer {
    margin-left: auto;
  }
  @container ${NARROW} {
    .nb-login-portal__header {
      padding: 10px 16px;
      flex-wrap: wrap;
    }
    .nb-login-portal__header nav {
      display: none;
    }
    .nb-login-portal__notice {
      padding: 10px 16px;
    }
    .nb-login-portal__main {
      grid-template-columns: 1fr;
      padding: 24px 16px;
      gap: 24px;
    }
    .nb-login-portal__illustration {
      display: none;
    }
    .nb-login-portal__card {
      padding: 24px 20px;
    }
    .nb-login-portal__footer {
      padding: 16px;
    }
    .nb-login-portal__footer .nb-login-screen__footer {
      margin-left: 0;
    }
  }
`;

function Portal({ values, slots }: TemplateProps) {
  const t = useT();
  const { token } = theme.useToken();
  const headerBg = safeColor(values.headerColor, '#0f172a');
  const headerInk = safeColor(values.headerTextColor, '#ffffff');
  const notice = str(values, 'noticeText');
  const noticeType = str(values, 'noticeType', 'info');
  const noticeColors = {
    info: { bg: token.colorInfoBg, border: token.colorInfoBorder, ink: token.colorText },
    warning: { bg: token.colorWarningBg, border: token.colorWarningBorder, ink: token.colorText },
    success: { bg: token.colorSuccessBg, border: token.colorSuccessBorder, ink: token.colorText },
  }[noticeType] || { bg: token.colorInfoBg, border: token.colorInfoBorder, ink: token.colorText };
  const illustration = useImageUrl(image(values, 'sideImage'));
  const address = str(values, 'footerAddress');
  const contact = str(values, 'footerContact');
  const showLanguage = bool(values, 'showLanguageSwitcher', true) && slots.languageSwitcher;
  return (
    <Screen template="portal">
      <div className={layout}>
        <header
          className="nb-login-portal__header nb-login-screen__header"
          style={{ background: headerBg, color: headerInk }}
        >
          <Logo values={values} height={Math.min(Number(values.logoHeight) || 32, 48)} />
          {str(values, 'headerTitle') ? <strong style={{ fontSize: 17 }}>{str(values, 'headerTitle')}</strong> : null}
          <LinkList items={list<LinkItem>(values, 'headerLinks')} label={t('Header links')} />
          {showLanguage ? (
            <div
              className="nb-login-screen__language"
              style={{ marginLeft: list(values, 'headerLinks').length ? 0 : 'auto' }}
            >
              {slots.languageSwitcher}
            </div>
          ) : null}
        </header>
        {notice ? (
          <div
            className="nb-login-portal__notice"
            role="status"
            style={{
              background: noticeColors.bg,
              borderBottom: `1px solid ${noticeColors.border}`,
              color: noticeColors.ink,
            }}
          >
            {notice}
          </div>
        ) : null}
        <main className="nb-login-portal__main">
          <div className="nb-login-portal__intro">
            <Heading values={values} align="left" size={32} />
            {illustration ? (
              <div
                className="nb-login-portal__illustration"
                role={image(values, 'sideImage')?.alt ? 'img' : undefined}
                aria-label={image(values, 'sideImage')?.alt || undefined}
                style={{ background: backgroundWith(illustration, token.colorFillQuaternary) }}
              />
            ) : null}
          </div>
          <div
            className="nb-login-portal__card nb-login-screen__panel"
            style={{
              background: token.colorBgContainer,
              border: `1px solid ${token.colorBorderSecondary}`,
              boxShadow: token.boxShadowTertiary,
            }}
          >
            <FormArea style={{ maxWidth: 'none' }}>{slots.form}</FormArea>
          </div>
        </main>
        <div
          className="nb-login-portal__footer"
          style={{
            background: token.colorBgContainer,
            borderTop: `1px solid ${token.colorBorderSecondary}`,
            color: token.colorTextSecondary,
          }}
        >
          {address ? <address>{address}</address> : null}
          {contact ? <div style={{ whiteSpace: 'pre-line' }}>{contact}</div> : null}
          <Footer
            values={{ ...values, showLanguageSwitcher: false }}
            slots={slots}
            align="left"
            linksLabel={t('Footer links')}
          />
        </div>
      </div>
    </Screen>
  );
}

export const portalTemplate: LoginTemplate = {
  key: 'portal',
  title: 'Corporate Portal',
  description:
    'An intranet-style page with a header bar, an optional notice banner, an introduction beside the form and a full footer.',
  bestFor: 'Company intranets, staff portals and partner extranets',
  fields: [
    logoField,
    logoHeightField,
    { name: 'headerTitle', type: 'text', label: 'Header title', group: 'content', maxLength: 60 },
    linkListField('headerLinks', 'Header links', 'content'),
    headlineField,
    subheadingField,
    {
      name: 'noticeText',
      type: 'text',
      label: 'Notice banner',
      group: 'content',
      maxLength: 200,
      help: 'Leave empty to hide the banner',
    },
    {
      name: 'noticeType',
      type: 'select',
      label: 'Notice style',
      group: 'content',
      options: [
        { label: 'Information', value: 'info' },
        { label: 'Warning', value: 'warning' },
        { label: 'Success', value: 'success' },
      ],
    },
    { name: 'sideImage', type: 'image', label: 'Illustration', group: 'images', imageKind: 'photo' },
    { name: 'headerColor', type: 'color', label: 'Header colour', group: 'colors', required: true },
    { name: 'headerTextColor', type: 'color', label: 'Header text colour', group: 'colors' },
    { name: 'footerAddress', type: 'textarea', label: 'Address', group: 'footer', maxLength: 200 },
    { name: 'footerContact', type: 'textarea', label: 'Contact details', group: 'footer', maxLength: 200 },
    primaryColorField,
    colorModeField,
    ...footerFields,
    ...displayFields,
  ],
  contrastPairs: [{ foreground: 'headerTextColor', background: 'headerColor' }],
  defaults: {
    ...commonDefaults,
    logoHeight: 32,
    headerTitle: 'Staff portal',
    headerLinks: [],
    headline: 'Sign in to the staff portal',
    subheading: 'Use your work account. Need help? Contact the IT service desk.',
    noticeText: '',
    noticeType: 'info',
    sideImage: { url: skylineArt, alt: '' },
    headerColor: '#0f172a',
    headerTextColor: '#ffffff',
    footerAddress: '',
    footerContact: '',
    primaryColor: '#0f62fe',
  },
  Component: Portal,
};
