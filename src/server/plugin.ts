import type { Context, Next } from '@nocobase/actions';
import type { Model } from '@nocobase/database';
import { Plugin } from '@nocobase/server';
import {
  ACL_SNIPPET,
  COLLECTION_CONFIG,
  COLLECTION_IMAGES,
  collectImageIds,
  LoginScreenConfig,
  MAX_CSS_LENGTH,
  MAX_VALUES_BYTES,
  PLUGIN_PACKAGE,
  PublicLoginScreen,
  RESOURCE,
  TemplateValues,
  UNUSED_IMAGE_GRACE_MS,
  UploadedImage,
} from '../common/constants';
import { checkImage, LoginScreenError } from './images';

type PlainObject = Record<string, unknown>;

const CONFIG_ID = 1;
const TEMPLATE_KEY = /^[A-Za-z0-9_-]{1,64}$/;

function isPlainObject(value: unknown): value is PlainObject {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

function toInteger(value: unknown): number | null {
  const number = typeof value === 'string' ? Number(value) : value;
  return typeof number === 'number' && Number.isInteger(number) && number > 0 ? number : null;
}

export class PluginLoginScreenServer extends Plugin {
  async load() {
    this.app.acl.registerSnippet({
      name: ACL_SNIPPET,
      actions: [`${RESOURCE}:getConfig`, `${RESOURCE}:put`, `${RESOURCE}:uploadImage`],
    });
    this.app.acl.allow(RESOURCE, ['get', 'image'], 'public');

    this.app.resourceManager.define({
      name: RESOURCE,
      actions: {
        get: this.wrap(async (ctx) => {
          ctx.body = await this.getPublic();
        }),
        getConfig: this.wrap(async (ctx) => {
          ctx.body = await this.getConfig();
        }),
        put: this.wrap(async (ctx) => {
          ctx.body = await this.saveConfig(ctx.action.params.values);
        }),
        uploadImage: this.wrap(async (ctx) => {
          const values = isPlainObject(ctx.action.params.values) ? ctx.action.params.values : {};
          ctx.body = await this.saveImage(values);
        }),
        image: this.serveImage,
      },
    });
  }

  private async findConfigRow(): Promise<Model | null> {
    return this.db.getRepository(COLLECTION_CONFIG).findOne({ filterByTk: CONFIG_ID });
  }

  async getConfig(): Promise<LoginScreenConfig> {
    const row = await this.findConfigRow();
    if (!row) {
      return { enabled: false, values: {}, customCss: '' };
    }
    return {
      enabled: !!row.get('enabled'),
      activeTemplate: (row.get('activeTemplate') as string) || undefined,
      values: isPlainObject(row.get('values')) ? (row.get('values') as Record<string, TemplateValues>) : {},
      customCss: (row.get('customCss') as string) || '',
      updatedAt: row.get('updatedAt') ? new Date(row.get('updatedAt') as string).toISOString() : undefined,
    };
  }

  /** Only what the sign-in page needs: the active template's values, nothing about other templates. */
  async getPublic(): Promise<PublicLoginScreen> {
    const config = await this.getConfig();
    if (!config.enabled || !config.activeTemplate) {
      return { enabled: false };
    }
    return {
      enabled: true,
      template: config.activeTemplate,
      values: config.values[config.activeTemplate] || {},
      customCss: config.customCss || '',
    };
  }

  async saveConfig(input: unknown): Promise<LoginScreenConfig> {
    if (!isPlainObject(input)) {
      throw new LoginScreenError('Invalid login screen settings');
    }
    const enabled = input.enabled === true;
    const activeTemplate = input.activeTemplate == null || input.activeTemplate === '' ? null : input.activeTemplate;
    if (activeTemplate !== null && (typeof activeTemplate !== 'string' || !TEMPLATE_KEY.test(activeTemplate))) {
      throw new LoginScreenError('Invalid template');
    }
    if (enabled && !activeTemplate) {
      throw new LoginScreenError('Choose a template before enabling the login screen');
    }

    const values = input.values ?? {};
    if (
      !isPlainObject(values) ||
      !Object.entries(values).every(([key, item]) => TEMPLATE_KEY.test(key) && isPlainObject(item))
    ) {
      throw new LoginScreenError('Invalid login screen settings');
    }
    if (Buffer.byteLength(JSON.stringify(values)) > MAX_VALUES_BYTES) {
      throw new LoginScreenError('The settings are too large');
    }

    const customCss = input.customCss ?? '';
    if (typeof customCss !== 'string') {
      throw new LoginScreenError('Invalid custom CSS');
    }
    if (customCss.length > MAX_CSS_LENGTH) {
      throw new LoginScreenError('Custom CSS is longer than {{limit}} characters', { limit: MAX_CSS_LENGTH });
    }
    // The CSS goes into a <style> element; a closing tag would end it and let the rest be read as HTML.
    if (/<\/style/i.test(customCss)) {
      throw new LoginScreenError('Custom CSS cannot contain "</style"');
    }

    const record = { enabled, activeTemplate, values, customCss };
    const repository = this.db.getRepository(COLLECTION_CONFIG);
    if (await this.findConfigRow()) {
      await repository.update({ filterByTk: CONFIG_ID, values: record });
    } else {
      await repository.create({ values: { id: CONFIG_ID, ...record } });
    }
    await this.deleteUnusedImages(values);
    return this.getConfig();
  }

  /** Deletes images no template refers to. Recent ones are kept: an admin may still be editing a design that uses them. */
  async deleteUnusedImages(values: unknown) {
    const used = [...collectImageIds(values)];
    const cutoff = new Date(Date.now() - UNUSED_IMAGE_GRACE_MS);
    await this.db.getRepository(COLLECTION_IMAGES).destroy({
      filter: {
        lastUsedAt: { $lt: cutoff },
        ...(used.length ? { id: { $notIn: used } } : {}),
      },
    });
  }

  async saveImage(values: PlainObject): Promise<UploadedImage> {
    const image = checkImage(values.mimetype, values.data);
    const repository = this.db.getRepository(COLLECTION_IMAGES);
    const existing = await repository.findOne({ filter: { hash: image.hash } });
    const toResult = (row: Model): UploadedImage => ({
      imageId: row.get('id') as number,
      hash: row.get('hash') as string,
      width: (row.get('width') as number) ?? undefined,
      height: (row.get('height') as number) ?? undefined,
      size: row.get('size') as number,
    });
    if (existing) {
      // Re-uploading counts as fresh use, so the clean-up grace period starts again.
      await existing.update({ lastUsedAt: new Date() });
      return toResult(existing);
    }
    const row = await repository.create({
      values: {
        mimetype: image.mimetype,
        data: image.data,
        size: image.data.length,
        width: toInteger(values.width),
        height: toInteger(values.height),
        hash: image.hash,
        lastUsedAt: new Date(),
      },
    });
    return toResult(row);
  }

  /** Raw image bytes for `<img src>`. The URL carries the hash (`v=`), so it can be cached forever. */
  private serveImage = async (ctx: Context, next: Next) => {
    const id = toInteger(ctx.action.params.filterByTk ?? ctx.action.params.id);
    const row = id ? await this.db.getRepository(COLLECTION_IMAGES).findOne({ filterByTk: id }) : null;
    if (!row) {
      ctx.throw(404, ctx.t('Image not found', { ns: PLUGIN_PACKAGE }));
    }
    const etag = `"${row.get('hash')}"`;
    ctx.withoutDataWrapping = true;
    ctx.set('ETag', etag);
    ctx.set('Cache-Control', 'public, max-age=31536000, immutable');
    ctx.set('X-Content-Type-Options', 'nosniff');
    ctx.set('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'; sandbox");
    if (ctx.get('If-None-Match') === etag) {
      ctx.status = 304;
      ctx.body = null;
    } else {
      ctx.type = row.get('mimetype') as string;
      ctx.body = row.get('data') as Buffer;
    }
    await next();
  };

  /** Turns validation errors into HTTP errors with translated messages. */
  private wrap(handler: (ctx: Context) => Promise<void>) {
    return async (ctx: Context, next: Next) => {
      try {
        await handler(ctx);
      } catch (error) {
        if (error instanceof LoginScreenError) {
          ctx.throw(
            error.status,
            ctx.t(error.message, { ns: PLUGIN_PACKAGE, ...error.params, interpolation: { escapeValue: false } }),
          );
        }
        throw error;
      }
      await next();
    };
  }
}

export default PluginLoginScreenServer;
