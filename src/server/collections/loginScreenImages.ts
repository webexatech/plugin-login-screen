import { defineCollection } from '@nocobase/database';

/**
 * Images used by the login screen, stored in the database rather than the file manager so that they load for signed-out
 * visitors whatever storage (local, private S3, …) the app uses. Served by `loginScreen:image`.
 */
export default defineCollection({
  name: 'loginScreenImages',
  dataCategory: 'system',
  dumpRules: 'required',
  migrationRules: ['overwrite', 'schema-only'],
  createdAt: true,
  updatedAt: false,
  fields: [
    { type: 'string', name: 'mimetype' },
    { type: 'blob', name: 'data', length: 'long', hidden: true },
    { type: 'integer', name: 'size' },
    { type: 'integer', name: 'width' },
    { type: 'integer', name: 'height' },
    { type: 'string', name: 'hash', unique: true },
    /** Set on upload and on re-upload of the same image; unused images are deleted only once this is old enough. */
    { type: 'date', name: 'lastUsedAt' },
  ],
});
