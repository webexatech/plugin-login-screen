import { render, screen, waitFor } from '@testing-library/react';
import React from 'react';
import { describe, expect, it } from 'vitest';
import type { PublicLoginScreen } from '../../common/constants';
import { LoginScreenLayout } from '../runtime/LoginScreenLayout';
import { createTemplateRegistry } from '../templates/registry';
import type { AuthPage } from '../templates/types';
import { authPageFromPath } from '../runtime/LoginScreenView';

const slots = {
  form: <form aria-label="auth form">form</form>,
  languageSwitcher: <span>lang</span>,
  poweredBy: <span>powered</span>,
};

function renderLayout(load: () => Promise<PublicLoginScreen>, page: AuthPage = 'signin') {
  return render(
    <LoginScreenLayout
      load={load}
      registry={createTemplateRegistry()}
      apiBase="/api/"
      slots={slots}
      page={page}
      systemTitle="Acme"
      Fallback={() => <div>stock layout</div>}
    />,
  );
}

describe('LoginScreenLayout', () => {
  it('shows the stock layout when no design is published', async () => {
    renderLayout(async () => ({ enabled: false }));
    expect(await screen.findByText('stock layout')).toBeTruthy();
  });

  it('shows the stock layout when loading fails', async () => {
    renderLayout(async () => {
      throw new Error('network');
    });
    expect(await screen.findByText('stock layout')).toBeTruthy();
  });

  it('shows the stock layout for an unknown template', async () => {
    renderLayout(async () => ({ enabled: true, template: 'gone', values: {} }));
    expect(await screen.findByText('stock layout')).toBeTruthy();
  });

  it('renders the published template around the auth form, with custom CSS', async () => {
    const { container } = renderLayout(async () => ({
      enabled: true,
      template: 'minimal',
      values: {
        headline: 'Hello team',
        footerText: '© Acme',
        footerLinks: [{ label: 'Bad', url: 'javascript:alert(1)' }],
      },
      customCss: '.nb-login-screen { outline: 1px solid red; }',
    }));
    expect(await screen.findByRole('heading', { name: 'Hello team' })).toBeTruthy();
    expect(screen.getByRole('form', { name: 'auth form' })).toBeTruthy();
    expect(screen.getByText('© Acme')).toBeTruthy();
    expect(screen.queryByText('Bad')).toBeNull();
    expect(container.querySelector('.nb-login-screen.nb-login-minimal')).toBeTruthy();
    expect(container.querySelector('style[data-nb-login-screen]')?.textContent).toContain('outline');
  });

  it('falls back to the app title when the headline is empty', async () => {
    renderLayout(async () => ({ enabled: true, template: 'splitHero', values: { headline: '' } }));
    await waitFor(() => expect(screen.getByRole('heading', { name: 'Acme' })).toBeTruthy());
  });

  it('renders every built-in template', async () => {
    for (const template of ['minimal', 'splitHero', 'glassCard', 'brandPanel', 'showcase', 'portal']) {
      const { unmount } = renderLayout(async () => ({ enabled: true, template, values: {} }));
      expect(await screen.findByRole('form', { name: 'auth form' })).toBeTruthy();
      unmount();
    }
  });

  it('shows the Brand Panel form title on sign-in only', async () => {
    const { unmount } = renderLayout(async () => ({ enabled: true, template: 'brandPanel', values: {} }), 'signin');
    expect(await screen.findByRole('heading', { name: 'Sign in' })).toBeTruthy();
    unmount();
    renderLayout(async () => ({ enabled: true, template: 'brandPanel', values: {} }), 'signup');
    await screen.findByRole('form', { name: 'auth form' });
    expect(screen.queryByRole('heading', { name: 'Sign in' })).toBeNull();
  });
});

describe('authPageFromPath', () => {
  it('reads the page from v1 and v2 paths', () => {
    expect(authPageFromPath('/signin')).toBe('signin');
    expect(authPageFromPath('/v2/signup/')).toBe('signup');
    expect(authPageFromPath('/apps/a/forgot-password')).toBe('forgot-password');
    expect(authPageFromPath('/admin')).toBe('other');
  });
});
