import { describe, expect, it } from 'vitest';
import { contrastRatio, resolveImageUrl, safeColor, safeHref } from '../templates/kit';
import { signInPath } from '../settings/services';
import { builtInTemplates } from '../templates/registry';
import { lowContrastPairs, missingRequiredFields } from '../settings/validate';
import { PublicConfigStore } from '../publicConfig';

describe('safeHref', () => {
  it.each(['https://example.com', 'http://x.test/a', 'mailto:help@example.com', 'tel:+911234', '/admin', '#top'])(
    'keeps %s',
    (url) => {
      expect(safeHref(url)).toBe(url);
    },
  );

  it.each(['javascript:alert(1)', ' JAVASCRIPT:alert(1)', 'data:text/html,x', '//evil.example', 'vbscript:x', '', 42])(
    'drops %s',
    (url) => {
      expect(safeHref(url)).toBeUndefined();
    },
  );
});

describe('safeColor', () => {
  it('accepts colours and rejects anything that could break out of a CSS value', () => {
    expect(safeColor('#4f46e5', 'x')).toBe('#4f46e5');
    expect(safeColor('rgb(1, 2, 3)', 'x')).toBe('rgb(1, 2, 3)');
    expect(safeColor('red; background: url(x)', 'fallback')).toBe('fallback');
    expect(safeColor(undefined, 'fallback')).toBe('fallback');
  });
});

describe('resolveImageUrl', () => {
  it('builds a cacheable URL for uploaded images', () => {
    expect(resolveImageUrl({ imageId: 7, hash: 'abc' }, '/api/')).toBe('/api/loginScreen:image?filterByTk=7&v=abc');
    expect(resolveImageUrl({ imageId: 7, hash: 'abc' }, 'https://x.test/api')).toBe(
      'https://x.test/api/loginScreen:image?filterByTk=7&v=abc',
    );
  });

  it('only inlines bundled image data URLs', () => {
    expect(resolveImageUrl({ url: 'data:image/svg+xml;charset=utf-8,%3Csvg' }, '/api/')).toMatch(/^data:image\/svg/);
    expect(resolveImageUrl({ url: 'https://tracker.example/pixel.png' }, '/api/')).toBeUndefined();
    expect(resolveImageUrl({ url: 'data:text/html,<script>' }, '/api/')).toBeUndefined();
  });
});

describe('contrastRatio', () => {
  it('matches WCAG values', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 0);
    expect(contrastRatio('#fff', '#fff')).toBeCloseTo(1, 5);
    expect(contrastRatio('red', '#fff')).toBeNull();
  });
});

describe('signInPath', () => {
  it('joins the router basename', () => {
    expect(signInPath('/')).toBe('/signin');
    expect(signInPath('/v2/')).toBe('/v2/signin');
    expect(signInPath(undefined)).toBe('/signin');
  });
});

describe('built-in templates', () => {
  it('has unique keys and no missing required values or low contrast in its defaults', () => {
    const keys = builtInTemplates.map((template) => template.key);
    expect(new Set(keys).size).toBe(keys.length);
    expect(keys).toHaveLength(6);
    for (const template of builtInTemplates) {
      expect(missingRequiredFields(template, template.defaults)).toEqual([]);
      expect(lowContrastPairs(template, template.defaults)).toEqual([]);
      for (const field of template.fields) {
        expect(field.label).toBeTruthy();
      }
    }
  });

  it('reports an empty required field and a low-contrast pair', () => {
    const brand = builtInTemplates.find((template) => template.key === 'brandPanel');
    const values = { ...brand.defaults, panelColor: '', panelTextColor: '#ffffff' };
    expect(missingRequiredFields(brand, values).map((field) => field.name)).toEqual(['panelColor']);
    const lowContrast = { ...brand.defaults, panelColor: '#ffff00', panelTextColor: '#ffffff' };
    expect(lowContrastPairs(brand, lowContrast)).toHaveLength(1);
  });
});

describe('PublicConfigStore', () => {
  it('fetches once, shares the result and refetches after invalidate or failure', async () => {
    let calls = 0;
    let fail = true;
    const store = new PublicConfigStore(async () => {
      calls += 1;
      if (fail) {
        fail = false;
        throw new Error('offline');
      }
      return { data: { data: { enabled: true, template: 'minimal', values: {} } } };
    });
    await expect(store.load()).rejects.toThrow('offline');
    const [a, b] = await Promise.all([store.load(), store.load()]);
    expect(a).toEqual(b);
    expect(calls).toBe(2);
    store.invalidate();
    await store.load();
    expect(calls).toBe(3);
  });
});
