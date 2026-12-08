import { describe, expect, it } from 'vitest';
import { MAX_IMAGE_BYTES } from '../../common/constants';
import { checkImage, LoginScreenError, sniffImageType, svgHasActiveContent } from '../images';

const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0]);
const webp = Buffer.concat([Buffer.from('RIFF'), Buffer.from([0, 0, 0, 0]), Buffer.from('WEBPVP8 ')]);
const svg = Buffer.from(
  '<?xml version="1.0"?>\n<svg xmlns="http://www.w3.org/2000/svg"><rect width="1" height="1"/></svg>',
);

const b64 = (data: Buffer) => data.toString('base64');

describe('sniffImageType', () => {
  it('recognises each allowed type from its bytes', () => {
    expect(sniffImageType(png)).toBe('image/png');
    expect(sniffImageType(jpeg)).toBe('image/jpeg');
    expect(sniffImageType(webp)).toBe('image/webp');
    expect(sniffImageType(svg)).toBe('image/svg+xml');
    expect(sniffImageType(Buffer.from('<svg viewBox="0 0 1 1"></svg>'))).toBe('image/svg+xml');
  });

  it('rejects anything else', () => {
    expect(sniffImageType(Buffer.from('GIF89a'))).toBeUndefined();
    expect(sniffImageType(Buffer.from('<html><svg></svg></html>'))).toBeUndefined();
    expect(sniffImageType(Buffer.from('%PDF-1.7'))).toBeUndefined();
  });
});

describe('svgHasActiveContent', () => {
  it.each([
    '<svg><script>alert(1)</script></svg>',
    '<svg onload="alert(1)"></svg>',
    '<svg><a href="javascript:alert(1)"><rect/></a></svg>',
    '<svg><foreignObject><div/></foreignObject></svg>',
  ])('flags %s', (text) => {
    expect(svgHasActiveContent(Buffer.from(text))).toBe(true);
  });

  it('accepts plain drawings', () => {
    expect(svgHasActiveContent(svg)).toBe(false);
  });
});

describe('checkImage', () => {
  it('returns the decoded bytes, real type and a sha256 hash', () => {
    const result = checkImage('image/png', b64(png));
    expect(result.mimetype).toBe('image/png');
    expect(result.data.equals(png)).toBe(true);
    expect(result.hash).toMatch(/^[0-9a-f]{64}$/);
  });

  it('accepts a data URL', () => {
    expect(checkImage('image/jpeg', `data:image/jpeg;base64,${b64(jpeg)}`).mimetype).toBe('image/jpeg');
  });

  it('rejects a type that is not allowed', () => {
    expect(() => checkImage('image/gif', b64(png))).toThrow(LoginScreenError);
  });

  it('rejects a declared type that does not match the bytes', () => {
    expect(() => checkImage('image/png', b64(jpeg))).toThrow('The file is not a valid {{type}} image');
  });

  it('rejects an oversized image', () => {
    const big = Buffer.concat([png, Buffer.alloc(MAX_IMAGE_BYTES)]);
    expect(() => checkImage('image/png', b64(big))).toThrow(/larger than/);
  });

  it('rejects an empty image', () => {
    expect(() => checkImage('image/png', '')).toThrow('The image is empty');
  });

  it('rejects an SVG with scripts', () => {
    expect(() => checkImage('image/svg+xml', b64(Buffer.from('<svg><script>x</script></svg>')))).toThrow(/not allowed/);
  });
});
