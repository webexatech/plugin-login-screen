import { css, cx } from '@emotion/css';
import { theme } from 'antd';
import React, { createContext, CSSProperties, ReactNode, useContext, useState } from 'react';
import type { ImageRef, TemplateValues } from '../../common/constants';
import { isImageRef } from '../../common/constants';
import type { TemplateSlots } from './types';

/** Width below which templates switch to their stacked, phone-sized layout (a container query, so previews follow it). */
export const NARROW = '(max-width: 760px)';

export interface LoginScreenEnv {
  /** Turns an image reference into a URL the browser can load. */
  resolveImage(ref: ImageRef): string | undefined;
  systemLogoUrl?: string;
  systemTitle?: string;
}

export const LoginScreenEnvContext = createContext<LoginScreenEnv>({ resolveImage: () => undefined });

export const useLoginScreenEnv = () => useContext(LoginScreenEnvContext);

/** Only bundled artwork may be inlined; anything else must be an uploaded image served by the plugin. */
const SAFE_DATA_URL = /^data:image\/(svg\+xml|png|jpeg|webp)[;,]/i;

export function resolveImageUrl(ref: ImageRef, apiBase: string): string | undefined {
  if (typeof ref.imageId === 'number') {
    const base = apiBase.endsWith('/') ? apiBase : `${apiBase}/`;
    return `${base}loginScreen:image?filterByTk=${ref.imageId}&v=${encodeURIComponent(ref.hash || '')}`;
  }
  if (typeof ref.url === 'string' && SAFE_DATA_URL.test(ref.url)) {
    return ref.url;
  }
  return undefined;
}

/** Links typed by an admin: web, mail and phone links, or paths in this app. Anything else (e.g. `javascript:`) is dropped. */
export function safeHref(url: unknown): string | undefined {
  if (typeof url !== 'string') {
    return undefined;
  }
  const value = url.trim();
  if (/^(https?:|mailto:|tel:)/i.test(value) || /^\/(?!\/)/.test(value) || value.startsWith('#')) {
    return value;
  }
  return undefined;
}

const COLOR = /^(#[0-9a-f]{3,8}|rgba?\([\d\s.,%]+\)|hsla?\([\d\s.,%deg]+\)|transparent)$/i;

export function safeColor(value: unknown, fallback: string): string {
  return typeof value === 'string' && COLOR.test(value.trim()) ? value.trim() : fallback;
}

export function str(values: TemplateValues, key: string, fallback = ''): string {
  const value = values[key];
  return typeof value === 'string' ? value : fallback;
}

export function bool(values: TemplateValues, key: string, fallback: boolean): boolean {
  const value = values[key];
  return typeof value === 'boolean' ? value : fallback;
}

export function num(values: TemplateValues, key: string, fallback: number): number {
  const value = values[key];
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

export function list<T extends Record<string, unknown>>(values: TemplateValues, key: string): T[] {
  const value = values[key];
  return Array.isArray(value) ? value.filter((item): item is T => !!item && typeof item === 'object') : [];
}

export function image(values: TemplateValues, key: string): ImageRef | undefined {
  const value = values[key];
  return isImageRef(value) ? value : undefined;
}

export function useImageUrl(ref: ImageRef | undefined): string | undefined {
  const env = useLoginScreenEnv();
  return ref ? env.resolveImage(ref) : undefined;
}

/** A CSS background for an optional image over a fallback colour or gradient. */
export function backgroundWith(url: string | undefined, fallback: string): string {
  return url ? `center / cover no-repeat url("${url.replace(/"/g, '%22')}"), ${fallback}` : fallback;
}

const rootClass = css`
  container-type: inline-size;
  position: relative;
  min-height: var(--nb-ls-min-height, 100vh);
  box-sizing: border-box;
  *,
  *::before,
  *::after {
    box-sizing: border-box;
  }
`;

/** Root of every template. Stable class names let admins target parts with custom CSS. */
export function Screen(props: { template: string; className?: string; style?: CSSProperties; children: ReactNode }) {
  const { token } = theme.useToken();
  return (
    <div
      className={cx('nb-login-screen', `nb-login-${props.template}`, rootClass, props.className)}
      style={{ color: token.colorText, background: token.colorBgLayout, ...props.style }}
    >
      {props.children}
    </div>
  );
}

const cornerClass = css`
  position: absolute;
  top: 16px;
  right: 16px;
  z-index: 3;
`;

export function LanguageCorner(props: { values: TemplateValues; slots: TemplateSlots; color?: string }) {
  if (!bool(props.values, 'showLanguageSwitcher', true) || !props.slots.languageSwitcher) {
    return null;
  }
  return (
    <div
      className={cx('nb-login-screen__language', cornerClass)}
      style={props.color ? { color: props.color } : undefined}
    >
      {props.slots.languageSwitcher}
    </div>
  );
}

/** The uploaded logo, else the system logo, else nothing. */
export function Logo(props: { values: TemplateValues; height?: number; className?: string }) {
  const env = useLoginScreenEnv();
  const ref = image(props.values, 'logo');
  const uploaded = useImageUrl(ref);
  const src = uploaded || env.systemLogoUrl;
  // The system logo can sit in private storage that signed-out visitors cannot read; hide it rather than show a broken image.
  const [failedSrc, setFailedSrc] = useState<string>();
  if (!src || failedSrc === src) {
    return null;
  }
  const height = props.height ?? num(props.values, 'logoHeight', 40);
  const alt = (uploaded && ref?.alt) || env.systemTitle || '';
  return (
    <img
      className={cx('nb-login-screen__logo', props.className)}
      src={src}
      alt={alt}
      style={{ height, width: 'auto', maxWidth: '100%', display: 'block', objectFit: 'contain' }}
      onError={() => setFailedSrc(src)}
    />
  );
}

/** Headline (falls back to the app title) and sub-heading. */
export function Heading(props: {
  values: TemplateValues;
  align?: 'left' | 'center';
  color?: string;
  mutedColor?: string;
  size?: number;
  className?: string;
}) {
  const { token } = theme.useToken();
  const env = useLoginScreenEnv();
  const headline = str(props.values, 'headline') || env.systemTitle || '';
  const subheading = str(props.values, 'subheading');
  const align = props.align ?? 'center';
  return (
    <div className={cx('nb-login-screen__heading', props.className)} style={{ textAlign: align }}>
      {headline ? (
        <h1
          style={{
            margin: 0,
            fontSize: props.size ?? 28,
            lineHeight: 1.2,
            fontWeight: 700,
            color: props.color ?? token.colorTextHeading,
            overflowWrap: 'anywhere',
          }}
        >
          {headline}
        </h1>
      ) : null}
      {subheading ? (
        <p
          style={{
            margin: '8px 0 0',
            fontSize: 15,
            lineHeight: 1.55,
            color: props.mutedColor ?? token.colorTextSecondary,
            whiteSpace: 'pre-line',
            overflowWrap: 'anywhere',
          }}
        >
          {subheading}
        </p>
      ) : null}
    </div>
  );
}

/** The sign-in form area. A fixed comfortable width; the forms inside stretch to it. */
export function FormArea(props: { children: ReactNode; className?: string; style?: CSSProperties }) {
  return (
    <section
      className={cx('nb-login-screen__form', props.className)}
      style={{ width: '100%', maxWidth: 360, ...props.style }}
    >
      {props.children}
    </section>
  );
}

const footerClass = css`
  font-size: 13px;
  line-height: 1.6;
  display: flex;
  flex-wrap: wrap;
  gap: 4px 16px;
  align-items: center;
  a {
    color: inherit;
    text-decoration: underline;
    text-underline-offset: 2px;
  }
  a:hover,
  a:focus-visible {
    opacity: 0.85;
  }
  ul {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 16px;
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .nb-brand,
  .nb-brand a {
    color: inherit;
  }
`;

export interface LinkItem extends Record<string, unknown> {
  label?: string;
  url?: string;
}

export function LinkList(props: { items: LinkItem[]; label: string }) {
  const links = props.items
    .map((item) => ({ label: typeof item.label === 'string' ? item.label.trim() : '', href: safeHref(item.url) }))
    .filter((item) => item.label && item.href);
  if (!links.length) {
    return null;
  }
  return (
    <nav aria-label={props.label}>
      <ul>
        {links.map((link, index) => {
          const external = /^https?:/i.test(link.href);
          return (
            <li key={index}>
              <a href={link.href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                {link.label}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Footer text, footer links and "Powered by", as each template allows. */
export function Footer(props: {
  values: TemplateValues;
  slots: TemplateSlots;
  align?: 'left' | 'center' | 'space-between';
  color?: string;
  className?: string;
  style?: CSSProperties;
  linksLabel: string;
}) {
  const { token } = theme.useToken();
  const text = str(props.values, 'footerText');
  const links = list<LinkItem>(props.values, 'footerLinks');
  const poweredBy = bool(props.values, 'showPoweredBy', true) ? props.slots.poweredBy : null;
  if (!text && !links.length && !poweredBy) {
    return null;
  }
  const align = props.align ?? 'center';
  return (
    <footer
      className={cx('nb-login-screen__footer', footerClass, props.className)}
      style={{
        color: props.color ?? token.colorTextDescription,
        justifyContent: align === 'space-between' ? 'space-between' : align === 'left' ? 'flex-start' : 'center',
        textAlign: align === 'left' ? 'left' : 'center',
        ...props.style,
      }}
    >
      {text ? <span>{text}</span> : null}
      <LinkList items={links} label={props.linksLabel} />
      {poweredBy ? <div>{poweredBy}</div> : null}
    </footer>
  );
}

/** WCAG relative luminance contrast ratio between two colours; `null` when either is not a hex colour. */
export function contrastRatio(foreground: string, background: string): number | null {
  const parse = (value: string) => {
    const hex = value.trim().replace(/^#/, '');
    const full =
      hex.length === 3 || hex.length === 4 ? [...hex.slice(0, 3)].map((c) => c + c).join('') : hex.slice(0, 6);
    if (!/^[0-9a-f]{6}$/i.test(full)) {
      return null;
    }
    const channel = (offset: number) => {
      const c = parseInt(full.slice(offset, offset + 2), 16) / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    };
    return 0.2126 * channel(0) + 0.7152 * channel(2) + 0.0722 * channel(4);
  };
  const a = parse(foreground);
  const b = parse(background);
  if (a === null || b === null) {
    return null;
  }
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}
