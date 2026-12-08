import { LeftOutlined, PauseOutlined, CaretRightOutlined, RightOutlined } from '@ant-design/icons';
import { css } from '@emotion/css';
import { theme } from 'antd';
import React, { useEffect, useState } from 'react';
import type { ImageRef } from '../../common/constants';
import { isImageRef } from '../../common/constants';
import { useT } from '../locale';
import { slideArt } from './art';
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
  LanguageCorner,
  list,
  Logo,
  NARROW,
  num,
  safeColor,
  Screen,
  useLoginScreenEnv,
} from './kit';
import type { LoginTemplate, TemplateProps } from './types';

const layout = css`
  display: grid;
  grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
  min-height: var(--nb-ls-min-height, 100vh);
  .nb-login-showcase__stage {
    display: flex;
    flex-direction: column;
    justify-content: center;
    padding: 48px 56px;
    gap: 24px;
  }
  .nb-login-showcase__frame {
    position: relative;
    border-radius: 18px;
    overflow: hidden;
    aspect-ratio: 3 / 2;
    box-shadow: 0 20px 50px rgba(15, 23, 42, 0.18);
  }
  .nb-login-showcase__frame img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
  .nb-login-showcase__controls {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .nb-login-showcase__controls button {
    border: 0;
    cursor: pointer;
    background: transparent;
    color: inherit;
    border-radius: 999px;
    min-width: 32px;
    height: 32px;
    display: inline-grid;
    place-items: center;
  }
  .nb-login-showcase__controls button:focus-visible {
    outline: 2px solid currentColor;
    outline-offset: 2px;
  }
  .nb-login-showcase__dot {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: currentColor;
    opacity: 0.3;
  }
  [aria-current='true'] > .nb-login-showcase__dot {
    opacity: 1;
  }
  .nb-login-showcase__side {
    position: relative;
    display: flex;
    flex-direction: column;
    padding: 32px 48px 24px;
  }
  .nb-login-showcase__body {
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
    .nb-login-showcase__stage {
      display: none;
    }
    .nb-login-showcase__side {
      padding: 24px 20px;
    }
  }
`;

interface Slide extends Record<string, unknown> {
  image?: ImageRef;
  title?: string;
  caption?: string;
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const query = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!query) {
      return undefined;
    }
    setReduced(query.matches);
    const onChange = (event: MediaQueryListEvent) => setReduced(event.matches);
    query.addEventListener?.('change', onChange);
    return () => query.removeEventListener?.('change', onChange);
  }, []);
  return reduced;
}

function Carousel({ slides, seconds }: { slides: Slide[]; seconds: number }) {
  const t = useT();
  const env = useLoginScreenEnv();
  const reducedMotion = usePrefersReducedMotion();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const count = slides.length;
  const playing = seconds > 0 && count > 1 && !paused && !hovered && !reducedMotion;

  useEffect(() => {
    if (!playing) {
      return undefined;
    }
    const timer = window.setInterval(() => setIndex((current) => (current + 1) % count), seconds * 1000);
    return () => window.clearInterval(timer);
  }, [playing, seconds, count]);

  useEffect(() => {
    if (index >= count) {
      setIndex(0);
    }
  }, [count, index]);

  if (!count) {
    return null;
  }
  const slide = slides[Math.min(index, count - 1)];
  const src = slide.image ? env.resolveImage(slide.image) : undefined;
  const go = (next: number) => setIndex((next + count) % count);

  return (
    <section
      aria-roledescription={t('carousel')}
      aria-label={t('Highlights')}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      style={{ display: 'flex', flexDirection: 'column', gap: 20 }}
    >
      <div
        role="group"
        aria-roledescription={t('slide')}
        aria-label={t('{{current}} of {{total}}', { current: index + 1, total: count })}
        aria-live={playing ? 'off' : 'polite'}
      >
        <div className="nb-login-showcase__frame">{src ? <img src={src} alt={slide.image?.alt || ''} /> : null}</div>
        {slide.title ? <h2 style={{ margin: '24px 0 0', fontSize: 22 }}>{slide.title}</h2> : null}
        {slide.caption ? <p style={{ margin: '8px 0 0', opacity: 0.8, lineHeight: 1.55 }}>{slide.caption}</p> : null}
      </div>
      {count > 1 ? (
        <div className="nb-login-showcase__controls">
          <button type="button" onClick={() => go(index - 1)} aria-label={t('Previous slide')}>
            <LeftOutlined />
          </button>
          {slides.map((_, dot) => (
            <button
              key={dot}
              type="button"
              onClick={() => go(dot)}
              aria-label={t('Show slide {{number}}', { number: dot + 1 })}
              aria-current={dot === index ? 'true' : undefined}
              style={{ minWidth: 24 }}
            >
              <span className="nb-login-showcase__dot" />
            </button>
          ))}
          <button type="button" onClick={() => go(index + 1)} aria-label={t('Next slide')}>
            <RightOutlined />
          </button>
          {seconds > 0 && !reducedMotion ? (
            <button
              type="button"
              onClick={() => setPaused((value) => !value)}
              aria-label={paused ? t('Play slideshow') : t('Pause slideshow')}
            >
              {paused ? <CaretRightOutlined /> : <PauseOutlined />}
            </button>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}

function Showcase({ values, slots }: TemplateProps) {
  const t = useT();
  const { token } = theme.useToken();
  const slides = list<Slide>(values, 'slides').filter((slide) => isImageRef(slide.image) || slide.title);
  const stage = safeColor(values.stageColor, token.colorFillQuaternary);
  const ink = safeColor(values.stageTextColor, token.colorTextHeading);
  return (
    <Screen template="showcase" style={{ background: token.colorBgContainer }}>
      <div className={layout}>
        <div className="nb-login-showcase__stage nb-login-screen__panel" style={{ background: stage, color: ink }}>
          <Carousel slides={slides} seconds={Math.min(Math.max(num(values, 'autoplaySeconds', 6), 0), 30)} />
        </div>
        <div className="nb-login-showcase__side">
          <LanguageCorner values={values} slots={slots} />
          <header>
            <Logo values={values} />
          </header>
          <main className="nb-login-showcase__body">
            <Heading values={values} align="left" />
            <FormArea style={{ maxWidth: 'none' }}>{slots.form}</FormArea>
          </main>
          <Footer values={values} slots={slots} align="left" linksLabel={t('Footer links')} />
        </div>
      </div>
    </Screen>
  );
}

export const showcaseTemplate: LoginTemplate = {
  key: 'showcase',
  title: 'Showcase Carousel',
  description:
    'Rotating slides with an image, title and caption beside the form. Good for product tours and announcements.',
  bestFor: 'Announcing new features, onboarding tips or company news at sign-in',
  fields: [
    logoField,
    logoHeightField,
    headlineField,
    subheadingField,
    {
      name: 'slides',
      type: 'list',
      label: 'Slides',
      group: 'images',
      itemLabel: 'Slide',
      maxItems: 5,
      required: true,
      itemFields: [
        { name: 'image', type: 'image', label: 'Image', group: 'images', imageKind: 'photo' },
        { name: 'title', type: 'text', label: 'Title', group: 'images', maxLength: 60 },
        { name: 'caption', type: 'textarea', label: 'Caption', group: 'images', maxLength: 200 },
      ],
    },
    {
      name: 'autoplaySeconds',
      type: 'slider',
      label: 'Seconds per slide',
      group: 'layout',
      min: 0,
      max: 15,
      step: 1,
      unit: 's',
      help: '0 turns autoplay off. Autoplay always stops for visitors who prefer reduced motion.',
    },
    { name: 'stageColor', type: 'color', label: 'Slide area colour', group: 'colors' },
    { name: 'stageTextColor', type: 'color', label: 'Slide text colour', group: 'colors' },
    primaryColorField,
    colorModeField,
    ...footerFields,
    ...displayFields,
  ],
  contrastPairs: [{ foreground: 'stageTextColor', background: 'stageColor' }],
  defaults: {
    ...commonDefaults,
    headline: 'Welcome back',
    subheading: 'Sign in to see what is new',
    slides: [
      {
        image: { url: slideArt[0], alt: '' },
        title: 'Dashboards that update live',
        caption: 'See every number your team cares about.',
      },
      {
        image: { url: slideArt[1], alt: '' },
        title: 'Automate the busywork',
        caption: 'Workflows run approvals and reminders for you.',
      },
      {
        image: { url: slideArt[2], alt: '' },
        title: 'Built for every team',
        caption: 'Sales, support and operations in one app.',
      },
    ],
    autoplaySeconds: 6,
    stageColor: '#eef2ff',
    stageTextColor: '#1e1b4b',
  },
  Component: Showcase,
};
