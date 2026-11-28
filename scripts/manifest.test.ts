import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

/** Plan 1D Task 5: the installable manifest (master prompt §8.4). Paths are relative so they resolve under /centum-pcmb/. */
const PUBLIC = fileURLToPath(new URL('../apps/web/public/', import.meta.url));

interface Manifest {
  name: string;
  short_name: string;
  start_url: string;
  scope: string;
  display: string;
  background_color: string;
  theme_color: string;
  icons: { src: string; sizes: string; type: string; purpose: string }[];
}

const manifest = (): Manifest => JSON.parse(readFileSync(join(PUBLIC, 'manifest.webmanifest'), 'utf8')) as Manifest;

describe('manifest.webmanifest', () => {
  it('names the app and opens Home standalone, inside the site', () => {
    const m = manifest();
    expect(m.name).toBe('Centum');
    expect(m.short_name).toBe('Centum');
    expect(m.start_url).toBe('./home/');
    expect(m.scope).toBe('./');
    expect(m.display).toBe('standalone');
    expect(m.background_color).toBe('#0b1020');
  });

  it('lists 192 and 512 icons and a maskable 512, every file present and every path relative', () => {
    const { icons } = manifest();
    expect(icons.map((i) => `${i.sizes} ${i.purpose}`).sort()).toEqual(['192x192 any', '512x512 any', '512x512 maskable']);
    for (const icon of icons) {
      expect(icon.src.startsWith('/')).toBe(false);
      expect(icon.type).toBe('image/png');
      const file = join(PUBLIC, icon.src);
      expect(existsSync(file), icon.src).toBe(true);
      expect(readFileSync(file).subarray(1, 4).toString('latin1')).toBe('PNG');
    }
  });

  it('has an Apple touch icon', () => {
    expect(existsSync(join(PUBLIC, 'icons', 'apple-touch-icon.png'))).toBe(true);
  });
});
