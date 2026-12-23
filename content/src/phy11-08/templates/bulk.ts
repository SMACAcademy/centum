import type { NumericQuestion } from '@centum/content-schema';
import type { Template } from '@centum/generators';
import { agrees, BOARD_ONLY, farFrom, g, g_NOTE, gOf, handOk, LIGHT, LINEAR, meta, METALS, near, nt, numeric, PA_NOTE, readNumbers, sci, sciTex, sig3, stretch, t3, tidy, yNote } from './kit';

/**
 * Bulk modulus, Poisson's ratio and the elastic energy of a wire (reprint 8.5.3 to 8.5.5). A pressure is always the extra
 * pressure, above that of the air, and a change of volume is asked as a decrease, so the answer is positive; the sign is
 * the subject of the lesson and of hw 21. Poisson's ratio and the energy are named by CBSE alone, so they carry cbse11
 * only. No table holds a case, or the ratio of a case, that a lesson, a check, a card or a hand-written question works:
 * a volume strain of 0.002 from a pressure, a modulus of 2.0 × 10⁹ Pa from a percentage (0.18% at 3.6 MPa), a depth of
 * 100 m, a steel rod with a strain of 0.0003, a ratio of 0.25 or 0.4, a load of 45 N with 0.4 mm, a stress of 50 MPa in
 * steel, an extension that is doubled, the hoist of the case study.
 */

// ---------------------------------------------------------------- bulk-modulus

const SQUEEZED: { name: string; B: number; V: number; p: number }[] = [];
for (const [name, B, ps, solid] of [
  ['water', 2.2, [1.1, 2.2, 3.3, 5.5, 8.8, 11], false],
  ['glycerine', 4.8, [1.2, 2.4, 3.6, 6, 9.6, 12], false],
  ['an oil', 1.6, [0.8, 1.6, 2, 3.2, 4, 8], false],
  ['copper', 140, [14, 28, 35, 42, 70], true],
  ['aluminium', 72, [18, 36, 54, 72, 90], true],
  ['steel', 160, [16, 32, 40, 64, 80], true],
] as const)
  for (const V of solid ? [2000, 4000, 5000, 8000] : [200, 250, 400, 500, 800, 2000]) for (const p of ps) if (!near(p / B, 2, 1e-9) && handOk((p * V) / (B * 1000)) && tidy((p * V) / (B * 1000), 3)) SQUEEZED.push({ name, B, V, p });

export const volumeChange: Template<NumericQuestion> = {
  ...meta('volume-change', 'bulk-modulus', 'easy'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { name, B, V, p } = rng.pick(SQUEEZED);
    const liquid = B < 10;
    const dV = (p * V) / (B * 1000);
    return numeric({
      prompt: liquid
        ? `A strong cylinder holds ${V} cm³ of ${name}. A piston raises the pressure on it by ${nt(p, 1)} MPa. By how many cubic centimetres does the volume of the liquid become smaller?`
        : `A solid block of ${name} with a volume of ${V} cm³ is lowered into an oil press, where the pressure on all its faces rises by ${p} MPa. By how many cubic centimetres does its volume become smaller?`,
      conventions: [`Bulk modulus of the ${name === 'an oil' ? 'oil' : name} = ${sci(B * 1e9)} Pa.`, '1 MPa = 10⁶ Pa.', sig3],
      hints: ['B = p/(decrease in volume/volume).', 'Find the fraction p/B first, then multiply by the volume.'],
      working: [
        { title: 'Volume strain', text: `$\\dfrac{p}{B} = \\dfrac{${nt(p, 1)}\\times10^6}{${sciTex(B * 1e9)}} = ${t3((p * 1e6) / (B * 1e9))}$` },
        { title: 'Decrease', text: `$${t3((p * 1e6) / (B * 1e9))}\\times${V} = ${t3(dV)}\\ \\text{cm}^3$` },
      ],
      explanation: liquid ? 'Even a pressure many times that of the air makes a liquid only a little smaller.' : 'Solids are the hardest to compress: their bulk moduli are the largest.',
      exact: dV,
      unit: 'cm³',
      errors: [
        { value: dV / V, mistake: 'Gave the fraction instead of the volume', why: 'p/B is the fraction by which the volume shrinks; multiply it by the volume.', key: true, misconceptionId: 'fraction-for-change' },
        { value: 3 * dV, mistake: 'Took p/B as the strain of each edge and multiplied by 3', why: 'The bulk modulus is defined with the volume strain itself, so p/B is already ΔV/V.', misconceptionId: 'edge-strain-tripled' },
      ],
    });
  },
  verify: (q) => {
    const [V, p] = readNumbers(q.prompt);
    const B = readNumbers(q.conventions[0]!)[0]!;
    // Raise the pressure in small steps and add up the decreases (for a small compression V stays the same).
    let dV = 0;
    for (let k = 0; k < 1000; k++) dV += (((p! * 1e6) / 1000) * V!) / B;
    return near(dV, q.exact ?? NaN, 1e-9) && agrees(q, q.exact ?? NaN);
  },
};

const PRESSED: { p: number; x: number; liquid: boolean }[] = [];
for (const p of [1.5, 2.1, 2.4, 3, 4.5, 6, 8, 12, 14, 18, 21, 24, 28, 32, 35, 45, 56, 64, 70, 80])
  for (const x of [0.02, 0.03, 0.04, 0.05, 0.08, 0.1, 0.12, 0.15, 0.2, 0.3, 0.4, 0.5]) {
    const B = p / (x / 100) / 1000; // in 10⁹ Pa
    const liquid = B < 10;
    if (tidy(B, 2) && !near(B, 2, 1e-9) && ((B >= 1 && B <= 5 && p <= 24) || (B >= 60 && B <= 170 && p >= 14)) && handOk(B)) PRESSED.push({ p, x, liquid });
  }

export const bulkFromPercent: Template<NumericQuestion> = {
  ...meta('bulk-from-percent', 'bulk-modulus', 'medium'),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const liquid = rng.bool();
    const { p, x } = rng.pick(PRESSED.filter((c) => c.liquid === liquid));
    const B = (p * 1e6) / (x / 100);
    return numeric({
      prompt: `When the pressure on ${liquid ? 'a liquid in a closed cylinder' : 'all sides of a solid metal block'} is raised by ${p} MPa, its volume becomes ${x}% smaller. What is the bulk modulus of the ${liquid ? 'liquid' : 'metal'}, in Pa?`,
      conventions: ['1 MPa = 10⁶ Pa.', 'Give the bulk modulus as a positive number.', sig3],
      hints: ['B = pressure/volume strain.', `A volume strain of ${x}% is ${x}/100.`],
      working: [
        { title: 'Volume strain', text: `$${x}\\% = ${t3(x / 100)}$` },
        { title: 'Bulk modulus', text: `$B = \\dfrac{${p}\\times10^6}{${t3(x / 100)}} = ${t3(B)}$ Pa` },
      ],
      explanation: 'B = −p/(ΔV/V): ΔV is negative here, and the minus sign makes B positive.',
      exact: B,
      unit: 'Pa',
      errors: [
        { value: B / 100, mistake: 'Used the percentage as the fraction', why: 'Divide the percentage by 100 first; the strain is a very small number.', key: true, misconceptionId: 'percent-not-converted' },
        { value: B / 3, mistake: 'Multiplied the given strain by 3', why: 'The strain is given for the volume, not for an edge, so use it as it stands.', misconceptionId: 'edge-strain-tripled' },
      ],
    });
  },
  verify: (q) => {
    const [p, x] = readNumbers(q.prompt);
    // A cube of this material with edge 1: the pressure must shrink its volume by the given percentage.
    return near(((p! * 1e6) / (q.exact ?? NaN)) * 100, x!, 1e-9) && agrees(q, q.exact ?? NaN);
  },
};

const DIVES: { B: number; x: number }[] = [];
for (const B of [0.98, 1.47, 1.96, 2.45, 2.94, 3.92])
  for (const x of [0.02, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.4]) {
    const h = (B * 1e9 * (x / 100)) / (1000 * g);
    if (h >= 30 && h <= 1000 && !near(h, 100, 1e-9) && handOk(h)) DIVES.push({ B, x });
  }

export const depthCompression: Template<NumericQuestion> = {
  ...meta('depth-compression', 'bulk-modulus', 'complex'),
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const { B, x } = rng.pick(DIVES);
    const p = B * 1e9 * (x / 100);
    const h = p / (1000 * g);
    return numeric({
      prompt: `A solid plastic ball is lowered slowly into a deep lake. At what depth is its volume ${x}% smaller than at the surface? Give the depth in metres.`,
      conventions: [`Bulk modulus of the plastic = ${sci(B * 1e9)} Pa.`, 'Density of the water = 1000 kg/m³, the same at all depths.', g_NOTE, sig3],
      hints: ['How large must the extra pressure be? Use B = p/(volume strain).', 'The extra pressure at a depth h is hρg.'],
      working: [
        { title: 'Extra pressure', text: `$p = B\\times\\dfrac{\\Delta V}{V} = ${sciTex(B * 1e9)}\\times${t3(x / 100)} = ${t3(p)}$ Pa` },
        { title: 'Depth', text: `$h = \\dfrac{p}{\\rho g} = \\dfrac{${t3(p)}}{1000\\times${g}}$` },
        { title: 'Answer', text: `$h = ${t3(h)}$ m` },
      ],
      explanation: 'The pressure of the air acts at the surface too, so only the water above the ball counts.',
      exact: h,
      unit: 'm',
      errors: [
        { value: 100 * h, mistake: 'Used the percentage as the fraction', why: 'Divide the percentage by 100 to get the volume strain.', key: true, misconceptionId: 'percent-not-converted' },
        { value: g * h, mistake: 'Left g out of the pressure', why: 'The extra pressure is hρg, not hρ.', misconceptionId: 'force-for-mass' },
        { value: 3 * h, mistake: 'Took the given strain as that of the radius and multiplied by 3', why: 'The strain is given for the volume, and B is defined with the volume strain.', misconceptionId: 'edge-strain-tripled' },
      ],
    });
  },
  verify: (q) => {
    const [x] = readNumbers(q.prompt);
    const B = readNumbers(q.conventions[0]!)[0]!;
    // Go down metre by metre: each metre of water adds its weight per unit area and squeezes a little more.
    const steps = 1000;
    let strain = 0;
    for (let k = 0; k < steps; k++) strain += (((q.exact ?? NaN) / steps) * 1000 * gOf(q)) / B;
    return near(strain * 100, x!, 1e-9) && agrees(q, q.exact ?? NaN);
  },
};

// ---------------------------------------------------------------- poissons-ratio (CBSE only)

const THINNER: { name: string; s: number; d: number; L: number; x: number }[] = [];
for (const [name, s] of [['steel', 0.29], ['copper', 0.34], ['brass', 0.35], ['an aluminium alloy', 0.33]] as const)
  for (const d of [5, 8, 10, 12, 20, 25, 40])
    for (const [L, x] of [[1.5, 0.6], [1.5, 0.9], [2, 0.6], [2, 0.8], [2, 1], [2.5, 0.5], [2.5, 1], [4, 1], [4, 1.6], [4, 2], [5, 1.5], [5, 2]] as const) {
      const dd = (s * d * x) / L;
      if (!(name === 'steel' && near(x / L, 0.3, 1e-9)) && tidy(dd, 3) && handOk(dd) && farFrom(dd, [(d * x) / L, (d * x) / L / s, s * x * 1000])) THINNER.push({ name, s, d, L, x });
    }

export const lateralContraction: Template<NumericQuestion> = {
  ...meta('lateral-contraction', 'poissons-ratio', 'medium', BOARD_ONLY),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { name, s, d, L, x } = rng.pick(THINNER);
    const long = (d * x) / L; // µm: mm × mm/m
    const dd = s * long;
    return numeric({
      prompt: `A round rod of ${name} is ${L} m long and ${d} mm in diameter. A pull along its length makes it ${x} mm longer. By how many micrometres does its diameter become smaller?`,
      conventions: [`Poisson’s ratio of the ${name === 'an aluminium alloy' ? 'alloy' : name} = ${s}.`, 'The rod stays within its elastic limit.', '1 µm = 10⁻⁶ m.', sig3],
      hints: ['Lateral strain = Poisson’s ratio × longitudinal strain.', 'Lateral strain = decrease in diameter/diameter.'],
      working: [
        { title: 'Longitudinal strain', text: `$\\dfrac{${x}\\times10^{-3}}{${L}} = ${t3(x / 1000 / L)}$` },
        { title: 'Lateral strain', text: `$${s}\\times${t3(x / 1000 / L)} = ${t3((s * x) / 1000 / L)}$` },
        { title: 'Decrease in diameter', text: `$${t3((s * x) / 1000 / L)}\\times${d}\\ \\text{mm} = ${t3(dd / 1000)}$ mm $= ${t3(dd)}\\ \\text{µm}$` },
      ],
      explanation: 'The change is far too small to see, but instruments can measure it.',
      exact: dd,
      unit: 'µm',
      errors: [
        { value: long, mistake: 'Took the two strains as equal', why: 'The lateral strain is only a fraction of the longitudinal one: multiply by Poisson’s ratio.', key: true, misconceptionId: 'lateral-equals-longitudinal' },
        { value: long / s, mistake: 'Divided by Poisson’s ratio', why: 'Poisson’s ratio is lateral strain/longitudinal strain, so the lateral strain is the product.', misconceptionId: 'ratio-inverted' },
        { value: s * x * 1000, mistake: 'Multiplied the extension itself by Poisson’s ratio', why: 'The ratio connects strains, not changes: divide by the length and multiply by the diameter.', misconceptionId: 'change-ratio' },
      ],
    });
  },
  verify: (q) => {
    const [L, d, x] = readNumbers(q.prompt);
    const s = readNumbers(q.conventions[0]!)[0]!;
    // Back from the answer: (decrease/diameter)/(extension/length) must be the printed ratio.
    return near(((q.exact ?? NaN) * 1e-6) / (d! * 1e-3) / ((x! * 1e-3) / L!), s, 1e-9) && agrees(q, q.exact ?? NaN);
  },
};

const MEASURED: { d: number; dd: number; L: number; x: number }[] = [];
for (const d of [4, 6, 10, 12, 15, 20, 25, 30, 40, 50])
  for (const dd of [0.9, 1.2, 1.4, 1.5, 1.8, 2.1, 2.4, 2.8, 3, 3.3, 3.5, 3.6, 4.2, 4.5, 5.6, 6, 7, 7.2, 8.4, 9])
    for (const [L, x] of [[1.5, 0.9], [2, 1], [2, 0.8], [2.5, 1], [4, 1.2], [4, 1.6], [5, 2], [5, 1.5]] as const) {
      const s = dd / 1000 / d / (x / 1000 / L);
      if (s >= 0.24 && s <= 0.42 && !near(s, 0.25, 1e-6) && !near(s, 0.4, 1e-6) && tidy(s, 3) && handOk(s)) MEASURED.push({ d, dd, L, x });
    }

export const poissonFromData: Template<NumericQuestion> = {
  ...meta('poisson-from-data', 'poissons-ratio', 'medium', BOARD_ONLY),
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const { d, dd, L, x } = rng.pick(MEASURED);
    const [lat, long] = [dd / 1000 / d, x / 1000 / L];
    return numeric({
      prompt: `A metal rod ${L} m long and ${d} mm in diameter is stretched. Its length grows by ${x} mm, and its diameter shrinks by ${dd} µm. What is Poisson’s ratio for the metal?`,
      conventions: ['Poisson’s ratio is a pure number.', '1 µm = 10⁻³ mm.', sig3],
      hints: ['Find the two strains separately, each with both lengths in the same unit.', 'Poisson’s ratio = lateral strain/longitudinal strain.'],
      working: [
        { title: 'Lateral strain', text: `$\\dfrac{${dd}\\times10^{-3}}{${d}} = ${t3(lat)}$` },
        { title: 'Longitudinal strain', text: `$\\dfrac{${x}\\times10^{-3}}{${L}} = ${t3(long)}$` },
        { title: 'Ratio', text: `$\\sigma = \\dfrac{${t3(lat)}}{${t3(long)}} = ${t3(lat / long)}$` },
      ],
      explanation: 'For most metals the ratio lies between about 0.25 and 0.4.',
      exact: lat / long,
      unit: '1',
      errors: [
        { value: long / lat, mistake: 'Divided the longitudinal strain by the lateral strain', why: 'It is the other way round: lateral over longitudinal, a number below 1 for metals.', key: true, misconceptionId: 'ratio-inverted' },
        { value: dd / 1000 / x, mistake: 'Divided the two changes instead of the two strains', why: 'Each change must first be divided by its own original length.', misconceptionId: 'change-ratio' },
      ],
    });
  },
  verify: (q) => {
    const [L, d, x, dd] = readNumbers(q.prompt);
    // With this ratio, the extension must make the diameter shrink by the measured amount.
    return near((q.exact ?? NaN) * (x! / 1000 / L!) * d! * 1000, dd!, 1e-9) && agrees(q, q.exact ?? NaN);
  },
};

// ---------------------------------------------------------------- elastic-energy (CBSE only)

const PULLED: { F: number; e: number }[] = [];
for (const F of [40, 50, 60, 80, 100, 120, 150, 200, 250, 400]) for (const e of [0.3, 0.5, 0.6, 0.8, 1.2, 1.5, 2, 2.5]) if (F * e !== 18 && handOk((F * e) / 2000)) PULLED.push({ F, e });

export const wireEnergy: Template<NumericQuestion> = {
  ...meta('wire-energy', 'elastic-energy', 'easy', BOARD_ONLY),
  kind: 'numeric',
  marks: 1,
  generate(rng) {
    const { F, e } = rng.pick(PULLED);
    const U = (F * e) / 2000;
    return numeric({
      prompt: `A steel wire is pulled slowly until the pull is ${F} N; it is then ${e} mm longer than before. How much elastic potential energy is stored in the wire, in J?`,
      conventions: [LINEAR, sig3],
      hints: ['The pull grows from 0 to its final value. What is its average?', 'Energy = ½ × force × extension, with the extension in metres.'],
      working: [
        { title: 'Formula', text: '$U = \\tfrac{1}{2}F\\,\\Delta L$' },
        { title: 'Substitute', text: `$U = \\tfrac{1}{2}\\times${F}\\times${e}\\times10^{-3} = ${t3(U)}$ J` },
      ],
      explanation: 'The pull is not constant while the wire stretches; its average is half of the final value.',
      exact: U,
      unit: 'J',
      errors: [
        { value: 2 * U, mistake: 'Left out the ½', why: 'Force × extension would be right for a constant force. Here it grows from zero, so its average is half.', key: true, misconceptionId: 'half-forgotten' },
        { value: 1000 * U, mistake: 'Left the extension in millimetres', why: 'For an answer in joules the extension must be in metres.', misconceptionId: 'units-not-matched' },
        { value: (F * (e / 1000) ** 2) / 2, mistake: 'Used ½ × force × (extension)²', why: '½kx² has the spring constant in it, not the force. With the force it is ½Fx.', misconceptionId: 'spring-formula-with-force' },
      ],
    });
  },
  verify: (q) => {
    const [F, e] = readNumbers(q.prompt);
    // The area under the force–extension line, strip by strip, for a wire that stretches by e at F.
    return near(stretch((F! / 1e-6) / (e! / 1000), 1e-6, 1, F!).work, q.exact ?? NaN, 1e-6) && agrees(q, q.exact ?? NaN);
  },
};

const DENSE: { metal: 'steel' | 'copper' | 'aluminium' | 'brass'; by: 'strain' | 'stress'; v: number }[] = [];
for (const metal of ['steel', 'copper', 'aluminium', 'brass'] as const) {
  for (const v of [2, 3, 4, 5, 6, 8]) if ((METALS[metal].Y * v) / 10 <= METALS[metal].max && handOk((METALS[metal].Y * v * v * 10) / 2)) DENSE.push({ metal, by: 'strain', v });
  for (const v of [12, 20, 24, 30, 36, 40, 42, 44, 45, 55, 60, 66, 80, 88, 100]) if (v <= METALS[metal].max && handOk((v * v * 1000) / (2 * METALS[metal].Y))) DENSE.push({ metal, by: 'stress', v });
}

export const energyDensity: Template<NumericQuestion> = {
  ...meta('energy-density', 'elastic-energy', 'medium', BOARD_ONLY),
  version: 2,
  kind: 'numeric',
  marks: 2,
  generate(rng) {
    const by = rng.bool() ? 'strain' : 'stress';
    const { metal, v } = rng.pick(DENSE.filter((x) => x.by === by));
    const Y = METALS[metal].Y * 1e9;
    const [stress, strain] = by === 'strain' ? [Y * v * 1e-4, v * 1e-4] : [v * 1e6, (v * 1e6) / Y];
    const u = (stress * strain) / 2;
    const a = metal === 'aluminium' ? 'An' : 'A';
    return numeric({
      prompt: by === 'strain' ? `${a} ${metal} wire is stretched until its strain is ${v} × 10⁻⁴. How much elastic energy does each cubic metre of the wire store, in J?` : `${a} ${metal} wire is stretched until the stress in it is ${v} MPa. How much elastic energy does each cubic metre of the wire store, in J?`,
      conventions: [yNote(metal), LINEAR, ...(by === 'stress' ? ['1 MPa = 10⁶ Pa.'] : [PA_NOTE]), sig3],
      hints: ['Energy per unit volume = ½ × stress × strain.', by === 'strain' ? 'Find the stress from Y × strain.' : 'Find the strain from stress/Y.'],
      working: [
        by === 'strain' ? { title: 'Stress', text: `$Y\\times\\text{strain} = ${sciTex(Y)}\\times${v}\\times10^{-4} = ${t3(stress)}$ Pa` } : { title: 'Strain', text: '$\\text{strain} = \\dfrac{\\text{stress}}{Y}$, so $u = \\tfrac{1}{2}\\times\\text{stress}\\times\\text{strain} = \\dfrac{(\\text{stress})^2}{2Y}$' },
        by === 'strain'
          ? { title: 'Energy per unit volume', text: `$u = \\tfrac{1}{2}\\times${t3(stress)}\\times${t3(strain)} = ${t3(u)}\\ \\text{J/m}^3$` }
          : { title: 'Energy per unit volume', text: `$u = \\dfrac{(${v}\\times10^6)^2}{2\\times${sciTex(Y)}} = ${t3(u)}\\ \\text{J/m}^3$` },
      ],
      explanation: 'A real wire has a volume of only a few cubic centimetres, so it stores very little.',
      exact: u,
      unit: 'J',
      errors: [
        { value: 2 * u, mistake: 'Left out the ½', why: 'Stress and strain grow together from zero, so the average stress is half of the final one.', key: true, misconceptionId: 'half-forgotten' },
        by === 'strain'
          ? { value: (Y * strain) / 2, mistake: 'Did not square the strain', why: 'The stress already contains the strain once: u = ½Y × (strain)².', misconceptionId: 'strain-not-squared' }
          : { value: stress / (2 * Y), mistake: 'Did not square the stress', why: 'The strain already contains the stress once: u = (stress)²/(2Y).', misconceptionId: 'strain-not-squared' },
      ],
    });
  },
  verify: (q) => {
    const [v] = readNumbers(q.prompt);
    const Y = readNumbers(q.conventions[0]!)[0]!;
    // A cube of the metal with edge 1 m, pulled up in small steps to the final force: the work done on it.
    const F = q.prompt.includes('MPa') ? v! * 1e6 : Y * v!;
    return near(stretch(Y, 1, 1, F).work, q.exact ?? NaN, 1e-6) && agrees(q, q.exact ?? NaN);
  },
};

const FURTHER: { W: number; e1: number; e2: number }[] = [];
for (const e1 of [0.2, 0.4, 0.5, 0.6, 0.8, 1])
  for (const r of [1.5, 2.5, 3, 4])
    for (const W of [0.02, 0.04, 0.05, 0.06, 0.08, 0.12, 0.2]) {
      const extra = W * (r * r - 1);
      if (e1 * r <= 3 && handOk(extra) && farFrom(extra, [W * (r - 1), W * r * r, W * (r - 1) ** 2])) FURTHER.push({ W, e1, e2: e1 * r });
    }

export const furtherWork: Template<NumericQuestion> = {
  ...meta('further-work', 'elastic-energy', 'complex', BOARD_ONLY),
  kind: 'numeric',
  marks: 3,
  generate(rng) {
    const { W, e1, e2 } = rng.pick(FURTHER);
    const r = e2 / e1;
    const extra = W * (r * r - 1);
    return numeric({
      prompt: `It takes ${W} J of work to stretch a wire slowly by ${e1} mm from its unloaded length. How much more work is needed to stretch it further, until it is ${nt(e2, 2)} mm longer than its unloaded length? Give the answer in J.`,
      conventions: [LINEAR, LIGHT, sig3],
      hints: ['The energy of the wire goes as the square of its extension.', 'The further work is the difference of the two energies.'],
      working: [
        { title: 'Energy at the larger extension', text: `$U_2 = U_1\\left(\\dfrac{${nt(e2, 2)}}{${e1}}\\right)^2 = ${W}\\times${nt(r, 2)}^2 = ${t3(W * r * r)}$ J` },
        { title: 'Further work', text: `$U_2 - U_1 = ${t3(W * r * r)} - ${W} = ${t3(extra)}$ J` },
      ],
      explanation: 'Each further millimetre needs more work than the one before, because the wire pulls back harder.',
      exact: extra,
      unit: 'J',
      errors: [
        { value: W * (r - 1), mistake: 'Took the work as proportional to the extension', why: 'The pull grows with the extension, so the work goes as its square.', key: true, misconceptionId: 'linear-energy' },
        { value: W * r * r, mistake: 'Gave the total work from the unloaded length', why: 'The first part of the work has already been done; take it away.', misconceptionId: 'total-for-extra' },
        { value: W * (r - 1) ** 2, mistake: 'Squared only the further extension', why: 'The wire is already stretched when the second part begins, so the pull does not start again from zero.', misconceptionId: 'extra-stretch-squared' },
      ],
    });
  },
  verify: (q) => {
    const [W, e1, e2] = readNumbers(q.prompt);
    // The pull is k × extension, with k from the first part; add up the work of the second part in small steps.
    const k = (2 * W!) / (e1! * e1!);
    let work = 0;
    const de = (e2! - e1!) / 1000;
    for (let i = 0; i < 1000; i++) work += k * (e1! + (i + 0.5) * de) * de;
    return near(work, q.exact ?? NaN, 1e-9) && agrees(q, q.exact ?? NaN);
  },
};

export const bulkTemplates = [volumeChange, bulkFromPercent, depthCompression];
export const poissonTemplates = [lateralContraction, poissonFromData];
export const energyTemplates = [wireEnergy, energyDensity, furtherWork];
