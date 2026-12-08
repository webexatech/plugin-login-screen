import { createMockServer, ExtendedAgent, MockServer } from '@nocobase/test';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { COLLECTION_IMAGES, UNUSED_IMAGE_GRACE_MS } from '../../common/constants';

const PACKAGE = '@webexatech/plugin-login-screen';
const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3, 4]);
const otherPng = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 5, 6, 7, 8]);

describe('loginScreen resource', () => {
  let app: MockServer;
  let adminAgent: ExtendedAgent;
  let memberAgent: ExtendedAgent;
  const prefix = () => app.resourceManager.options.prefix || '';

  beforeEach(async () => {
    app = await createMockServer({
      acl: true,
      plugins: [
        'error-handler',
        'field-sort',
        'auth',
        'users',
        'acl',
        'data-source-manager',
        'system-settings',
        PACKAGE,
      ],
    });
    const root = await app.db.getRepository('users').findOne({ filter: { 'roles.name': 'root' } });
    adminAgent = await app.agent().login(root);
    const member = await app.db.getRepository('users').create({
      values: { nickname: 'member', email: 'member@example.com', password: '12345678', roles: ['member'] },
    });
    memberAgent = await app.agent().login(member);
  });

  afterEach(async () => {
    await app.db.clean({ drop: true });
    await app.destroy();
  });

  const upload = (agent = adminAgent, data = png, mimetype = 'image/png') =>
    agent
      .post(`${prefix()}/loginScreen:uploadImage`)
      .send({ mimetype, data: data.toString('base64'), width: 10, height: 5 });

  const put = (values: Record<string, unknown>, agent = adminAgent) =>
    agent.post(`${prefix()}/loginScreen:put`).send(values);

  it('is disabled until configured, and readable by anyone', async () => {
    const res = await app.agent().get(`${prefix()}/loginScreen:get`);
    expect(res.status).toBe(200);
    expect(res.body.data).toEqual({ enabled: false });
  });

  it('publishes only the active template', async () => {
    const res = await put({
      enabled: true,
      activeTemplate: 'minimal',
      values: { minimal: { headline: 'Hi' }, splitHero: { headline: 'Secret draft' } },
      customCss: '.nb-login-screen { color: red; }',
    });
    expect(res.status).toBe(200);
    expect(res.body.data.values.splitHero.headline).toBe('Secret draft');

    const pub = await app.agent().get(`${prefix()}/loginScreen:get`);
    expect(pub.body.data).toEqual({
      enabled: true,
      template: 'minimal',
      values: { headline: 'Hi' },
      customCss: '.nb-login-screen { color: red; }',
    });
  });

  it('keeps everything but publishes nothing when disabled', async () => {
    await put({ enabled: false, activeTemplate: 'minimal', values: { minimal: { headline: 'Hi' } } });
    expect((await app.agent().get(`${prefix()}/loginScreen:get`)).body.data).toEqual({ enabled: false });
    expect((await adminAgent.get(`${prefix()}/loginScreen:getConfig`)).body.data.values.minimal.headline).toBe('Hi');
  });

  it('blocks writes and the full config for members and signed-out visitors', async () => {
    expect((await put({ enabled: false }, memberAgent)).status).toBe(403);
    expect((await memberAgent.get(`${prefix()}/loginScreen:getConfig`)).status).toBe(403);
    expect((await upload(memberAgent)).status).toBe(403);
    expect((await app.agent().post(`${prefix()}/loginScreen:put`).send({ enabled: false })).status).toBe(401);
  });

  it.each([
    [{ enabled: true }, 'Choose a template'],
    [{ activeTemplate: '../x' }, 'Invalid template'],
    [{ values: { minimal: 'x' } }, 'Invalid login screen settings'],
    [{ customCss: 'a{}</style><script>' }, '</style'],
    [{ customCss: 'a'.repeat(50_001) }, 'longer than'],
  ])('rejects invalid settings %#', async (values, message) => {
    const res = await put(values);
    expect(res.status).toBe(400);
    expect(JSON.stringify(res.body)).toContain(message);
  });

  it('stores an uploaded image and serves it publicly with cache headers', async () => {
    const res = await upload();
    expect(res.status).toBe(200);
    const { imageId, hash, size } = res.body.data;
    expect(size).toBe(png.length);

    const image = await app.agent().get(`${prefix()}/loginScreen:image?filterByTk=${imageId}&v=${hash}`).buffer(true);
    expect(image.status).toBe(200);
    expect(image.headers['content-type']).toBe('image/png');
    expect(image.headers['cache-control']).toContain('immutable');
    expect(image.headers['x-content-type-options']).toBe('nosniff');
    expect(image.headers['content-security-policy']).toContain('sandbox');
    expect(Buffer.from(image.body).equals(png)).toBe(true);

    const cached = await app
      .agent()
      .get(`${prefix()}/loginScreen:image?filterByTk=${imageId}`)
      .set('If-None-Match', `"${hash}"`);
    expect(cached.status).toBe(304);
  });

  it('reuses the row for an identical image', async () => {
    const first = await upload();
    const second = await upload();
    expect(second.body.data.imageId).toBe(first.body.data.imageId);
    expect(await app.db.getRepository(COLLECTION_IMAGES).count()).toBe(1);
  });

  it('rejects a file whose bytes do not match its type', async () => {
    const res = await upload(adminAgent, png, 'image/jpeg');
    expect(res.status).toBe(400);
    expect(JSON.stringify(res.body)).toContain('image/jpeg');
  });

  it('answers 404 for a missing image', async () => {
    expect((await app.agent().get(`${prefix()}/loginScreen:image?filterByTk=999`)).status).toBe(404);
  });

  it('deletes old unreferenced images on save, keeping used and recent ones', async () => {
    const used = (await upload()).body.data;
    const unused = (await upload(adminAgent, otherPng)).body.data;
    const recent = (await upload(adminAgent, Buffer.concat([png, Buffer.from([9])]))).body.data;
    const old = new Date(Date.now() - UNUSED_IMAGE_GRACE_MS - 1000);
    const repo = app.db.getRepository(COLLECTION_IMAGES);
    await repo.update({ filter: { id: { $in: [used.imageId, unused.imageId] } }, values: { lastUsedAt: old } });

    await put({ activeTemplate: 'minimal', values: { minimal: { logo: { imageId: used.imageId, hash: used.hash } } } });

    const ids = (await repo.find()).map((row) => row.get('id'));
    expect(ids).toContain(used.imageId);
    expect(ids).toContain(recent.imageId);
    expect(ids).not.toContain(unused.imageId);
  });
});
