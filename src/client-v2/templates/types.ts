import type { ComponentType, ReactNode } from 'react';
import type { TemplateValues } from '../../common/constants';

export type FieldType = 'text' | 'textarea' | 'image' | 'color' | 'select' | 'switch' | 'slider' | 'list';

export type FieldGroup = 'content' | 'images' | 'colors' | 'layout' | 'footer' | 'display';

/**
 * One editable field of a template. The settings form, the required/optional list in the gallery and validation are all
 * generated from these. Labels, help and option labels are English i18n keys in this plugin's namespace.
 */
export interface FieldDef {
  name: string;
  type: FieldType;
  label: string;
  group: FieldGroup;
  required?: boolean;
  help?: string;
  placeholder?: string;
  maxLength?: number;
  /** `select` */
  options?: Array<{ label: string; value: string }>;
  /** `slider` */
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  /** `image`: `icon` images (logos, avatars) are resized smaller than `photo` images. */
  imageKind?: 'icon' | 'photo';
  /** `list` */
  itemFields?: FieldDef[];
  maxItems?: number;
  itemLabel?: string;
}

/** What the page around the template provides. Templates arrange these; they never implement sign-in themselves. */
export interface TemplateSlots {
  /** The sign-in / sign-up / password form from plugin-auth (or a mock in previews). */
  form: ReactNode;
  languageSwitcher: ReactNode;
  poweredBy: ReactNode;
}

/** Which auth page is showing. Templates show sign-in-specific copy only on `signin`. */
export type AuthPage = 'signin' | 'signup' | 'forgot-password' | 'reset-password' | 'other';

export interface TemplateProps {
  values: TemplateValues;
  slots: TemplateSlots;
  page: AuthPage;
}

export interface LoginTemplate {
  key: string;
  title: string;
  description: string;
  bestFor: string;
  fields: FieldDef[];
  /** Text/background colour fields checked against WCAG AA (4.5:1) in the settings, by field name. */
  contrastPairs?: Array<{ foreground: string; background: string }>;
  /** Values a template starts with when it is first chosen; also what the gallery shows. */
  defaults: TemplateValues;
  Component: ComponentType<TemplateProps>;
}
