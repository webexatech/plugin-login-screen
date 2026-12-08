import { defineCollection } from '@nocobase/database';

/** The login screen design: one row (id 1), like `systemSettings`. */
export default defineCollection({
  name: 'loginScreenConfig',
  dataCategory: 'system',
  dumpRules: 'required',
  migrationRules: ['overwrite', 'schema-only'],
  fields: [
    { type: 'boolean', name: 'enabled', defaultValue: false },
    { type: 'string', name: 'activeTemplate' },
    /** Values per template key: `{ [templateKey]: { headline: '…', logo: { imageId, hash, alt }, … } }`. */
    { type: 'json', name: 'values', defaultValue: {} },
    { type: 'text', name: 'customCss' },
  ],
});
