// Ported from Lumen physics-engine (gasbox.ts: its seeded crowd). Centum:
// - A dot moves with the two components of its velocity that lie in the picture. Lumen gave it its whole speed in the picture.
// - The dots come in pairs with opposite velocities, so that the average velocity of the crowd is zero, as in a gas at rest.
// - How far the dots have come is kept by the model, in lengths of the box. Lumen multiplied the speed of the moment by the whole
//   time, so that all dots jumped to new places when the temperature or the volume was changed during Play.

/** One drawn molecule: its first place in the box (0 to 1), and two components of its velocity in units of the rms speed. */
export interface CrowdMolecule {
  x: number;
  y: number;
  ux: number;
  uy: number;
}

/** A fixed, seeded crowd of an even number of molecules, so that every drawing and every test sees the same one. */
export function gasCrowd(count: number, seed = 20261223): CrowdMolecule[] {
  let s = seed >>> 0 || 1;
  const random = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const gauss = () => Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random());
  const raw: [number, number][] = Array.from({ length: Math.ceil(count / 2) }, () => [gauss(), gauss()]);
  // Two of the three directions hold two thirds of v²rms.
  const size = Math.sqrt((2 / 3) / (raw.reduce((sum, [a, b]) => sum + a * a + b * b, 0) / raw.length));
  return Array.from({ length: count }, (_, i) => {
    const [a, b] = raw[i >> 1]!;
    const way = i % 2 === 0 ? size : -size;
    // Places spread evenly, for any number of molecules taken from the front.
    return { x: (0.5 + i * 0.7548776662466927) % 1, y: (0.5 + i * 0.5698402909980532) % 1, ux: a * way, uy: b * way };
  });
}

export const GAS_CROWD: readonly CrowdMolecule[] = gasCrowd(48);

/** Folds a coordinate back and forth into 0 to 1, as a ball that bounces between two walls. */
export function crowdFold(u: number): number {
  const m = ((u % 2) + 2) % 2;
  return m <= 1 ? m : 2 - m;
}

/** Where a molecule is when one of rms speed would have come `across` lengths and `up` heights of the box. */
export const crowdPlace = (m: CrowdMolecule, across: number, up: number): [number, number] => [crowdFold(m.x + m.ux * across), crowdFold(m.y + m.uy * up)];

/** What `across` has grown by since the molecule last hit the far wall (x = 1); null before its first hit. */
export function crowdSinceHit(m: CrowdMolecule, across: number): number | null {
  const at = m.x + m.ux * across;
  // The far wall stands at every odd number of the unfolded line.
  const wall = m.ux > 0 ? 2 * Math.floor((at + 1) / 2) - 1 : 2 * Math.ceil((at - 1) / 2) + 1;
  if (m.ux > 0 ? wall < 1 : wall > -1) return null;
  return Math.abs((at - wall) / m.ux);
}
