import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { metadata } from './layout';

/**
 * A shared link shows a preview card (owner, 2026-12-15): Open Graph and Twitter tags, and a 1200 x 630 image that
 * Next links from app/opengraph-image.png with the base path. Link previews need absolute URLs, so the site's origin
 * is the metadata base.
 */
const here = dirname(fileURLToPath(import.meta.url));

function pngSize(file: string): { width: number; height: number } {
  const png = readFileSync(file);
  expect(png.subarray(1, 4).toString('latin1')).toBe('PNG');
  return { width: png.readUInt32BE(16), height: png.readUInt32BE(20) };
}

describe('link preview', () => {
  it('uses the live site as the base for absolute preview URLs', () => {
    expect(String(metadata.metadataBase)).toBe('https://smacacademy.github.io/');
  });

  it('describes the site for Open Graph', () => {
    expect(metadata.openGraph).toMatchObject({ type: 'website', siteName: 'Centum', title: 'Centum', locale: 'en_IN' });
    expect((metadata.openGraph as { description?: string }).description).toBe(metadata.description);
  });

  it('asks for a large image card on Twitter and X', () => {
    expect(metadata.twitter).toMatchObject({ card: 'summary_large_image', title: 'Centum', description: metadata.description });
  });

  it('has a 1200 x 630 preview image with alt text', () => {
    expect(pngSize(join(here, 'opengraph-image.png'))).toEqual({ width: 1200, height: 630 });
    expect(pngSize(join(here, 'twitter-image.png'))).toEqual({ width: 1200, height: 630 });
    expect(readFileSync(join(here, 'opengraph-image.alt.txt'), 'utf8').trim()).toMatch(/^Centum/);
  });
});
