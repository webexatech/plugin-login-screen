import { Registry } from '@nocobase/utils/client';
import { brandPanelTemplate } from './brandPanel';
import { glassCardTemplate } from './glassCard';
import { minimalTemplate } from './minimal';
import { portalTemplate } from './portal';
import { showcaseTemplate } from './showcase';
import { splitHeroTemplate } from './splitHero';
import type { LoginTemplate } from './types';

export const builtInTemplates: LoginTemplate[] = [
  minimalTemplate,
  splitHeroTemplate,
  glassCardTemplate,
  brandPanelTemplate,
  showcaseTemplate,
  portalTemplate,
];

/** Templates by key. Other plugins add theirs with `plugin.templates.register(template.key, template)`. */
export function createTemplateRegistry() {
  const registry = new Registry<LoginTemplate>();
  builtInTemplates.forEach((template) => registry.register(template.key, template));
  return registry;
}

export type TemplateRegistry = Registry<LoginTemplate>;

export function listTemplates(registry: TemplateRegistry): LoginTemplate[] {
  return [...registry.getValues()];
}
