import type { LabSpec } from '@centum/content-schema/lite';
import type { CSSProperties } from 'react';

/** A circle as a path: centre (x, y), radius r. */
const o = (x: number, y: number, r: number) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;

/**
 * A small drawing of what each lab model shows (a circuit, a lens, two slits…), for cards that must stay light: no
 * canvas, no lab code. Two strokes, coloured from the lab's own colour roles (--lab-*), so every theme works.
 */
const ART: Record<string, [main: string, accent: string]> = {
  dccircuit: ['M21 10H8v28h32V10H27M17 38l2-4 3 8 3-8 3 8 2-4', 'M21 4v12M27 7v6'],
  rayoptics: ['M24 6c6 7 6 29 0 36c-6-7-6-29 0-36z', 'M3 15h21l21 18M3 33h21l21-18'],
  waveoptics: ['M12 4v15M12 23v2M12 29v15', 'M18 15a9 9 0 0 1 0 18M24 10a15 15 0 0 1 0 28M30 5a21 21 0 0 1 0 38'],
  lorentz: [o(24, 24, 14), 'M8 8l4 4M12 8l-4 4M36 36l4 4M40 36l-4 4M36 8l4 4M40 8l-4 4M24 10h6M27 7l3 3-3 3'],
  magmatter: ['M14 20h20v8H14zM24 20v8', 'M14 24C2 8 46 8 34 24M14 24C2 40 46 40 34 24'],
  induction: ['M8 30c4 0 4-14 8-14s4 14 8 14 4-14 8-14 4 14 8 14', 'M20 4v8M28 4v8M20 8h8M24 38v8M20 42l4 4 4-4'],
  accircuit: ['M3 26c5-16 10-16 15 0s10 16 15 0 9-12 12-6', 'M24 24l10-10M24 24h12'],
  efield: [`${o(14, 24, 4)}${o(34, 24, 4)}M12 24h4M32 24h4M34 22v4`, 'M18 21c3-7 9-7 12 0M18 27c3 7 9 7 12 0M14 20C14 8 34 8 34 20M14 28c0 12 20 12 20 0'],
  capacitor: ['M20 8v32M28 8v32M4 24h16M28 24h16', 'M22 14h4M22 34h4'],
  photoelectric: ['M32 6v36', `M4 12c2-3 4 3 6 0s4 3 6 0 4 3 6 0l7 5${o(38, 26, 2)}M40 25l6-4`],
  hydrogen: [`${o(24, 24, 3)}${o(24, 24, 10)}${o(24, 24, 18)}`, 'M33 15c1-3 4-1 5-4s4-1 5-4'],
  nucleus: [`${o(19, 20, 5)}${o(29, 22, 5)}${o(22, 30, 5)}`, `${o(31, 32, 5)}${o(25, 13, 4)}`],
  semiconductor: ['M16 14l16 10-16 10zM32 14v20', 'M4 24h12M32 24h12'],
  projectile: ['M4 42h40M6 42C14 2 34 2 42 42', `${o(12, 27, 2)}${o(24, 13, 2)}${o(36, 27, 2)}`],
  relmotion: [o(22, 26, 14), 'M22 12h18M36 8l4 4-4 4M22 12v8M19 17l3 3 3-3'],
  'vector-2d': ['M6 40l24-12M30 28l8-20', 'M6 40L38 8M31 9l7-1-1 7'],
  'forces-block': ['M4 40h40V14zM19.8 29.7l8.4-5.4-5.5-8.4-8.3 5.4z', 'M21 23v12M18 32l3 3 3-3M30 22l8-5M34 16l4 1-1 4'],
  pulleys: [`${o(24, 10, 6)}M18 10v16M30 10v22`, 'M14 26h8v10h-8zM26 32h8v8h-8z'],
  'energy-track': ['M4 40h24M4 40l24-16M13 32.7l5-3.3 3.3 5-5 3.3z', 'M33 40V30M38 40V22M43 40V14'],
  collisions: ['M4 38h40M7 26h12v10H7zM29 28h10v8H29z', 'M9 19h9M15 16l3 3-3 3M37 19h-6M34 16l-3 3 3 3'],
  cmass: [`M8 22h32${o(8, 22, 3)}${o(38, 22, 6)}`, 'M31 24l-6 14h12z'],
  rotation: [`${o(24, 26, 14)}M24 26l10-10`, 'M34 16V4M31 7l3-3 3 3M22 26h4'],
  rolling: [`M4 14l40 26H4z${o(21, 14, 7)}`, 'M21 14l5 3M32 16l9 6M41 17v5h-5'],
  orbits: [`${o(32, 24, 6)}M4 24a19 13 0 1 0 38 0a19 13 0 1 0-38 0`, `${o(11, 14, 2)}M32 24L11 14M32 24L5 20`],
  orbitfield: [`${o(16, 28, 10)}M16 28L30 14`, 'M40 8v12M36 16l4 4 4-4M32 30v7M29 34l3 3 3-3M40 34v5M37.5 36.5l2.5 2.5 2.5-2.5'],
  materials: ['M8 6h16M16 6v26M10 32h12v9H10z', 'M28 6v34h16M28 40l5-20c2-6 6-7 11-7'],
  moduli: ['M8 40h24L42 14H18z', 'M8 40V14h10M20 7h14M30 3l4 4-4 4'],
  fluids: ['M6 8v34h36V8M6 16h10M32 16h10', 'M16 9h16v16H16zM24 40v-9M21 34l3-3 3 3'],
  flow: ['M4 14c10 0 10 6 20 6s10-6 20-6M4 36c10 0 10-6 20-6s10 6 20 6', 'M4 25h34M34 21l4 4-4 4M12 14V5M24 20v-8'],
  thermal: ['M6 6v36h38M8 40l5-10h9l9-17h7l5-6', `${o(17, 30, 3)}M22 42v5M30 42v5M14 42v5`],
  heatflow: ['M4 14h10v20H4zM34 14h10v20H34zM14 20h20v8H14z', 'M17 24h13M26 20l4 4-4 4M9 10c-3-3 3-4 0-7M39 38v6'],
  gasprocess: ['M8 8v34h14V8M8 22h14M15 22V6', 'M28 8v34h16M31 14c1 14 5 21 13 23M12 6l3-3 3 3'],
  heatengine: ['M6 4v38h38M12 12c3 10 8 14 16 16', 'M12 12c1 12 4 19 10 22M28 28c4 5 7 8 12 9M22 34c6 2 12 3 18 3'],
  gasbox: ['M40 10H6v28h34M30 11v26M30 24h13M39 20l4 4-4 4', `${o(12, 17, 2)}${o(21, 15, 2)}${o(15, 27, 2)}${o(23, 25, 2)}${o(12, 34, 2)}${o(24, 33, 2)}`],
  molecules: ['M6 38l10-12 8 7 5-17 13-6', `${o(16, 26, 3)}${o(24, 33, 3)}${o(29, 16, 3)}${o(42, 10, 3)}`],
  spring: ['M4 10v18h40M4 21h3l2-5 4 9 4-9 4 9 2-4h3M26 14h12v14H26z', 'M5 39q4.5-10 9 0t9 0 9 0 9 0'],
  pendulum: [`M14 5h20M24 5L12 32${o(10, 36, 4)}`, 'M24 11v4M24 20v4M24 29v4M18 40c8 4 16 1 21-6M32 34h7v7'],
  wave: ['M3 18c4-14 9-14 13 0s9 14 13 0 9-14 13 0', `${o(16, 18, 3)}M16 25v9M13 31l3 3 3-3M4 42h38M38 38l4 4-4 4`],
  sound: ['M4 12h40M4 36h40M4 12v24', 'M6 24c8-12 18-12 24 0 4 7 9 9 14 10M6 24c8 12 18 12 24 0 4-7 9-9 14-10'],
  'kinematics-1d': ['M6 4v30h38M6 30C20 29 30 18 40 6', `${o(7, 42, 2)}${o(13, 42, 2)}${o(21, 42, 2)}${o(31, 42, 2)}${o(43, 42, 2)}`],
};
const FALLBACK: [string, string] = ['M6 38l10-20 8 12 6-8 12 16z', o(34, 12, 4)];

/** The lab's two colour roles: the first variable's, then the first different one among its quantities. */
function rolesOf(spec: LabSpec): [string, string] {
  const first = spec.variables.find((v) => v.color && v.color !== 'neutral')?.color ?? 'curve';
  const second = [...spec.quantities, ...spec.variables].find((q) => q.color && q.color !== first && q.color !== 'neutral')?.color ?? 'vector';
  return [first, second];
}

/** The card colours of a lab, as CSS variables for its card (--sim-a, --sim-b). */
export function labColours(spec: LabSpec): CSSProperties {
  const [a, b] = rolesOf(spec);
  return { '--sim-a': `var(--lab-${a})`, '--sim-b': `var(--lab-${b})` } as CSSProperties;
}

export function LabArt({ spec, size = 72 }: { spec: LabSpec; size?: number }) {
  const [main, accent] = ART[spec.simulation.model] ?? FALLBACK;
  return (
    <svg className="lab-art" width={size} height={size} viewBox="0 0 48 48" fill="none" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d={main} stroke="var(--sim-a)" />
      <path d={accent} stroke="var(--sim-b)" />
    </svg>
  );
}
