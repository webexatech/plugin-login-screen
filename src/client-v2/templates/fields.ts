import type { FieldDef } from './types';

const linkItemFields: FieldDef[] = [
  { name: 'label', type: 'text', label: 'Label', group: 'footer', maxLength: 40 },
  {
    name: 'url',
    type: 'text',
    label: 'URL',
    group: 'footer',
    placeholder: 'https://… or /path',
    help: 'Web, mailto: and tel: links, or a path in this app',
  },
];

export const logoField: FieldDef = {
  name: 'logo',
  type: 'image',
  label: 'Logo',
  group: 'content',
  imageKind: 'icon',
  help: 'Leave empty to use the logo from System settings',
};

export const logoHeightField: FieldDef = {
  name: 'logoHeight',
  type: 'slider',
  label: 'Logo height',
  group: 'content',
  min: 24,
  max: 96,
  step: 4,
  unit: 'px',
};

export const headlineField: FieldDef = {
  name: 'headline',
  type: 'text',
  label: 'Headline',
  group: 'content',
  maxLength: 80,
  help: 'Leave empty to use the app title',
};

export const subheadingField: FieldDef = {
  name: 'subheading',
  type: 'textarea',
  label: 'Sub-heading',
  group: 'content',
  maxLength: 240,
};

export const primaryColorField: FieldDef = {
  name: 'primaryColor',
  type: 'color',
  label: 'Primary colour',
  group: 'colors',
  help: 'Buttons and links on the sign-in form',
};

export const colorModeField: FieldDef = {
  name: 'colorMode',
  type: 'select',
  label: 'Colour mode',
  group: 'colors',
  options: [
    { label: 'Light', value: 'light' },
    { label: 'Dark', value: 'dark' },
  ],
};

export const footerFields: FieldDef[] = [
  {
    name: 'footerText',
    type: 'text',
    label: 'Footer text',
    group: 'footer',
    maxLength: 120,
    placeholder: '© 2026 Your company',
  },
  {
    name: 'footerLinks',
    type: 'list',
    label: 'Footer links',
    group: 'footer',
    itemLabel: 'Link',
    maxItems: 5,
    itemFields: linkItemFields,
  },
];

export const displayFields: FieldDef[] = [
  { name: 'showLanguageSwitcher', type: 'switch', label: 'Show language switcher', group: 'display' },
  { name: 'showPoweredBy', type: 'switch', label: 'Show "Powered by"', group: 'display' },
];

export const linkListField = (name: string, label: string, group: FieldDef['group']): FieldDef => ({
  name,
  type: 'list',
  label,
  group,
  itemLabel: 'Link',
  maxItems: 5,
  itemFields: linkItemFields.map((field) => ({ ...field, group })),
});

export const commonDefaults = {
  logoHeight: 40,
  headline: '',
  subheading: '',
  primaryColor: '#4f46e5',
  colorMode: 'light',
  footerText: '',
  footerLinks: [],
  showLanguageSwitcher: true,
  showPoweredBy: true,
};
