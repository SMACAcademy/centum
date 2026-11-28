// Generates the app icons from the Centum ring mark (apps/web/src/app/icon.svg's shapes), plan 1D Task 5.
// Run with `pnpm icons`; the PNGs are committed, so this is only needed when the mark or its colours change.
// Ported from CA_Foundation scripts/make-icons.mjs.
import { mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'apps', 'web', 'public', 'icons');
// The dark theme's tokens (apps/web/src/ui/theme/tokens.css): page background, ring track and primary.
const BACKGROUND = '#0b1020';
const TRACK = '#26314d';
const PRIMARY = '#7c86ff';

/** The ring on a 512 grid: a track and an arc about seven eighths round, as in icon.svg (scaled by 8). */
const MARK = `<circle cx="256" cy="256" r="152" fill="none" stroke="${TRACK}" stroke-width="64"/>
  <path d="M256 104a152 152 0 1 1-144.56 105.04" fill="none" stroke="${PRIMARY}" stroke-width="64" stroke-linecap="round"/>`;

/**
 * A 512 x 512 icon: the mark scaled about the centre, on a rounded or full-bleed background. Maskable icons keep the
 * mark inside the central safe zone (a circle of 40% of the width), so the mark is drawn smaller.
 */
function compose({ scale, radius }) {
  const shift = (512 * (1 - scale)) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="${radius}" fill="${BACKGROUND}"/>
  <g transform="translate(${shift} ${shift}) scale(${scale})">${MARK}</g>
</svg>
`;
}

const rounded = compose({ scale: 1, radius: 112 });
const maskable = compose({ scale: 0.68, radius: 0 });
const appleTouch = compose({ scale: 0.86, radius: 0 });

await mkdir(outDir, { recursive: true });
const targets = [
  ['icon-192.png', rounded, 192],
  ['icon-512.png', rounded, 512],
  ['icon-maskable-512.png', maskable, 512],
  ['apple-touch-icon.png', appleTouch, 180],
  ['../../src/app/apple-icon.png', appleTouch, 180],
];
for (const [name, svg, size] of targets) {
  await sharp(Buffer.from(svg), { density: 384 }).resize(size, size).png({ compressionLevel: 9, palette: true }).toFile(join(outDir, name));
  console.log(`apps/web/public/icons/${name} (${size} x ${size})`);
}
