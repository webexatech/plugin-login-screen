import type { TemplateValues } from '../../common/constants';
import { isImageRef } from '../../common/constants';
import { contrastRatio } from '../templates/kit';
import type { FieldDef, LoginTemplate } from '../templates/types';

function isFilled(field: FieldDef, value: unknown): boolean {
  switch (field.type) {
    case 'image':
      return isImageRef(value);
    case 'list':
      return (
        Array.isArray(value) &&
        value.some((item) => item && typeof item === 'object' && Object.values(item).some(Boolean))
      );
    case 'switch':
    case 'slider':
      return value !== undefined && value !== null;
    default:
      return typeof value === 'string' ? value.trim() !== '' : value !== undefined && value !== null;
  }
}

/** Required fields (top level) that are empty, in template order. */
export function missingRequiredFields(template: LoginTemplate, values: TemplateValues): FieldDef[] {
  return template.fields.filter((field) => field.required && !isFilled(field, values[field.name]));
}

/** Colour pairs below WCAG AA contrast for normal text (4.5:1). */
export function lowContrastPairs(template: LoginTemplate, values: TemplateValues) {
  return (template.contrastPairs || [])
    .map((pair) => {
      const foreground = values[pair.foreground];
      const background = values[pair.background];
      const ratio =
        typeof foreground === 'string' && typeof background === 'string' ? contrastRatio(foreground, background) : null;
      return { ...pair, ratio };
    })
    .filter((pair): pair is typeof pair & { ratio: number } => pair.ratio !== null && pair.ratio < 4.5);
}

export function fieldLabel(template: LoginTemplate, name: string): string {
  return template.fields.find((field) => field.name === name)?.label || name;
}
