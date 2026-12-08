import { GlobalOutlined } from '@ant-design/icons';
import { Button, Input, Space } from 'antd';
import React, { useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { TemplateValues } from '../../common/constants';
import { useT } from '../locale';
import { LoginScreenView } from '../runtime/LoginScreenView';
import type { LoginScreenEnv } from '../templates/kit';
import type { LoginTemplate, TemplateSlots } from '../templates/types';

export type Device = 'desktop' | 'tablet' | 'mobile';

export const DEVICES: Record<Device, { width: number; height: number }> = {
  desktop: { width: 1366, height: 820 },
  tablet: { width: 820, height: 1000 },
  mobile: { width: 390, height: 780 },
};

/** A stand-in for the sign-in form, with the same controls the real password form has. */
function MockForm() {
  const t = useT();
  return (
    <Space direction="vertical" size={16} style={{ display: 'flex' }}>
      <Input size="large" placeholder={t('Username/Email')} />
      <Input.Password size="large" placeholder={t('Password')} />
      <Button type="primary" size="large" block>
        {t('Sign in')}
      </Button>
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <Button type="link" style={{ padding: 0 }}>
          {t('Create an account')}
        </Button>
        <Button type="link" style={{ padding: 0 }}>
          {t('Forgot password')}
        </Button>
      </div>
    </Space>
  );
}

export function useMockSlots(): TemplateSlots {
  return useMemo(
    () => ({
      form: <MockForm />,
      languageSwitcher: (
        <span style={{ display: 'inline-flex', gap: 6, alignItems: 'center', fontSize: 14 }}>
          <GlobalOutlined /> English
        </span>
      ),
      poweredBy: <span>Powered by NocoBase</span>,
    }),
    [],
  );
}

/**
 * Renders a template at a virtual screen size and scales it down to fit. Templates use container queries, so a "mobile"
 * preview shows the real phone layout. The preview is inert: it cannot be focused or clicked.
 */
export function ScaledPreview(props: {
  template: LoginTemplate;
  values: TemplateValues;
  env: LoginScreenEnv;
  device: Device;
  customCss?: string;
  /** Height the preview may use; defaults to the scaled screen height. */
  maxHeight?: number;
  label: string;
}) {
  const outer = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const slots = useMockSlots();
  const screen = DEVICES[props.device];

  useLayoutEffect(() => {
    const element = outer.current;
    if (!element) {
      return undefined;
    }
    setWidth(element.clientWidth);
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const fitWidth = width ? width / screen.width : 0;
  const fitHeight = props.maxHeight ? props.maxHeight / screen.height : Infinity;
  const scale = Math.min(fitWidth, fitHeight, 1);
  const scaledWidth = screen.width * scale;

  return (
    <div ref={outer} role="img" aria-label={props.label} style={{ width: '100%' }}>
      <div
        style={{
          width: scaledWidth || '100%',
          height: screen.height * scale,
          margin: '0 auto',
          overflow: 'hidden',
          borderRadius: 8,
          boxShadow: '0 0 0 1px rgba(0,0,0,0.08), 0 8px 24px rgba(0,0,0,0.08)',
          background: '#fff',
        }}
      >
        {scale > 0 ? (
          <div
            // React 18 does not know the `inert` attribute; set it directly so nothing inside can take focus.
            ref={(node) => node?.setAttribute('inert', '')}
            aria-hidden="true"
            style={
              {
                width: screen.width,
                height: screen.height,
                transform: `scale(${scale})`,
                transformOrigin: 'top left',
                overflow: 'hidden',
                pointerEvents: 'none',
                '--nb-ls-min-height': `${screen.height}px`,
              } as React.CSSProperties
            }
          >
            <LoginScreenView
              template={props.template}
              values={props.values}
              slots={slots}
              env={props.env}
              customCss={props.customCss}
            />
          </div>
        ) : null}
      </div>
    </div>
  );
}
