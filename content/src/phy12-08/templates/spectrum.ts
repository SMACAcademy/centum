import type { McqQuestion } from '@centum/content-schema';
import type { Template } from '@centum/generators';
import { BANDS, C, CBSE, CHAPTER, answerText, bandIndex, bandMistakes, cTex, cap, inside, lambdaText, mcq, readNumbers, show, tex, type BandId } from './kit';

/** The spectrum: placing a wave in its band, the order of the bands, and their uses (concepts `em-spectrum`, `spectrum-uses`). */

const RANGES = 'Use the usual wavelength ranges; the bands overlap only near their edges.';
const optionsFor = (i: number) =>
  bandMistakes(i).map((m) => ({ value: cap(BANDS[m.index]!.name), mistake: m.mistake, why: m.why, misconceptionId: m.misconceptionId, ...(m.key ? { key: true as const } : {}) }));
const UNIT_FACTOR: Record<string, number> = { nm: 1e-9, 'µm': 1e-6, cm: 1e-2 };
const bandName = (i: number) => cap(BANDS[i]!.name);

export const bandFromWavelength: Template<McqQuestion> = {
  id: `${CHAPTER}.band-from-wavelength`,
  chapterId: CHAPTER,
  conceptId: 'em-spectrum',
  kind: 'mcq',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE,
  version: 2,
  marks: 1,
  generate(rng) {
    const i = rng.int(0, BANDS.length - 1);
    const lambda = rng.pick(inside[BANDS[i]!.id]);
    const p = lambdaText(lambda);
    return mcq(rng, {
      prompt: `An electromagnetic wave has a wavelength of $${p.tex}$ ${p.unit} in vacuum. To which part of the electromagnetic spectrum does it belong?`,
      conventions: [RANGES],
      hints: ['In order of increasing wavelength: gamma, X-rays, ultraviolet, visible, infrared, microwaves, radio.', 'Write the wavelength in metres to compare it with the ranges.'],
      working: [
        { title: 'In metres', text: `$\\lambda = ${show(lambda, 2).tex}\\,\\text{m}$` },
        { title: 'Band', text: `That lies in the range of ${BANDS[i]!.name}.` },
      ],
      explanation: 'Visible light is only 400 nm to 700 nm; everything shorter is ultraviolet and beyond, everything longer is infrared and beyond.',
      correct: bandName(i),
      errors: optionsFor(i),
    });
  },
  verify: (q) => {
    const unit = Object.keys(UNIT_FACTOR).find((u) => q.prompt.includes(`$ ${u} `));
    const lambda = readNumbers(q.prompt)[0]! * (unit ? UNIT_FACTOR[unit]! : 1);
    // Independent route: compare the frequency with the band edges' frequencies, c/λ_max.
    const nu = C / lambda;
    const i = BANDS.findIndex((b) => nu > C / b.max);
    return answerText(q) === bandName(i) && i === bandIndex(lambda);
  },
};

/** Wavelengths whose frequency c/λ prints with at most two significant figures. */
const TIDY: { id: BandId; lambda: number }[] = (Object.entries(inside) as [BandId, number[]][]).flatMap(([id, values]) =>
  values.filter((l) => {
    const f = C / l;
    return Number(f.toPrecision(2)) === Number(f.toPrecision(12));
  }).map((lambda) => ({ id, lambda })),
);

export const bandFromFrequency: Template<McqQuestion> = {
  id: `${CHAPTER}.band-from-frequency`,
  chapterId: CHAPTER,
  conceptId: 'em-spectrum',
  kind: 'mcq',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE,
  version: 2,
  marks: 1,
  generate(rng) {
    const id = rng.pick(BANDS).id;
    const { lambda } = rng.pick(TIDY.filter((t) => t.id === id));
    const f = Number((C / lambda).toPrecision(2));
    const i = bandIndex(lambda);
    return mcq(rng, {
      prompt: `Electromagnetic radiation of frequency $${tex(f)}$ Hz travels through vacuum. To which part of the spectrum does it belong? Take $c = ${cTex}$.`,
      conventions: [RANGES],
      hints: ['Find the wavelength first: λ = c/ν.', 'Then place λ among the bands.'],
      working: [
        { title: 'Wavelength', text: `$\\lambda = \\dfrac{c}{\\nu} = \\dfrac{${tex(C)}}{${tex(f)}} = ${show(lambda, 2).tex}\\,\\text{m}$` },
        { title: 'Band', text: `That lies in the range of ${BANDS[i]!.name}.` },
      ],
      explanation: 'The higher the frequency, the shorter the wavelength and the further the wave sits towards gamma rays.',
      correct: bandName(i),
      errors: optionsFor(i),
    });
  },
  verify: (q) => {
    const [f, c] = readNumbers(q.prompt);
    return answerText(q) === bandName(bandIndex(c! / f!));
  },
};

type Use = { use: string; band: BandId; wrong: { band: BandId; why: string; misconceptionId: string; key?: true }[] };
const USES: Use[] = [
  {
    use: 'killing germs in the lamps of water purifiers',
    band: 'uv',
    wrong: [
      { band: 'xray', why: 'X-rays are for imaging and some cancer treatment; purifier lamps give out ultraviolet.', misconceptionId: 'uv-x-confused', key: true },
      { band: 'ir', why: 'Infrared only warms the water; ultraviolet is what kills germs.', misconceptionId: 'band-use-mixed' },
      { band: 'micro', why: 'Microwaves heat water; they are not used to sterilise it.', misconceptionId: 'band-use-mixed' },
    ],
  },
  {
    use: 'the radar that guides aircraft',
    band: 'micro',
    wrong: [
      { band: 'radio', why: 'Radar needs short waves that reflect sharply from an aircraft: microwaves.', misconceptionId: 'radio-micro-radar', key: true },
      { band: 'visible', why: 'Radar must work at night and through cloud, which visible light cannot.', misconceptionId: 'radio-micro-radar' },
      { band: 'gamma', why: 'Gamma rays come from nuclei and are not used for navigation.', misconceptionId: 'band-use-mixed' },
    ],
  },
  {
    use: 'the remote control of a television set',
    band: 'ir',
    wrong: [
      { band: 'radio', why: 'The remote has a small LED that flashes infrared; radio carries broadcasts.', misconceptionId: 'ir-radio-remote', key: true },
      { band: 'micro', why: 'Microwaves are for radar and ovens; the remote’s LED gives infrared.', misconceptionId: 'band-use-mixed' },
      { band: 'uv', why: 'Ultraviolet is for sterilising; the remote uses infrared.', misconceptionId: 'band-use-mixed' },
    ],
  },
  {
    use: 'heating food in a kitchen oven tuned to a frequency that water molecules absorb strongly',
    band: 'micro',
    wrong: [
      { band: 'ir', why: 'The oven’s magnetron makes microwaves, chosen to match water molecules.', misconceptionId: 'micro-ir-heating', key: true },
      { band: 'uv', why: 'Ultraviolet would not heat food through; the oven uses microwaves.', misconceptionId: 'band-use-mixed' },
      { band: 'radio', why: 'Broadcast radio waves pass through food without heating it noticeably.', misconceptionId: 'band-use-mixed' },
    ],
  },
  {
    use: 'imaging a broken bone in a hospital',
    band: 'xray',
    wrong: [
      { band: 'gamma', why: 'Bone images are made with X-rays from an X-ray tube; gamma rays are used to destroy cancer cells.', misconceptionId: 'gamma-x-imaging', key: true },
      { band: 'uv', why: 'Ultraviolet does not pass through the body to show bones.', misconceptionId: 'uv-x-confused' },
      { band: 'micro', why: 'Microwaves are for radar and ovens, not bone images.', misconceptionId: 'band-use-mixed' },
    ],
  },
  {
    use: 'destroying cancer cells with the radiation from a radioactive source',
    band: 'gamma',
    wrong: [
      { band: 'uv', why: 'Ultraviolet is stopped by the skin; a radioactive source gives out gamma rays.', misconceptionId: 'band-use-mixed', key: true },
      { band: 'ir', why: 'Infrared only warms tissue; radiotherapy from a radioactive source uses gamma rays.', misconceptionId: 'band-use-mixed' },
      { band: 'micro', why: 'Microwaves are not given out by radioactive nuclei.', misconceptionId: 'band-use-mixed' },
    ],
  },
  {
    use: 'FM radio broadcasting',
    band: 'radio',
    wrong: [
      { band: 'micro', why: 'FM stations work near 100 MHz, a wavelength of about 3 m: radio waves.', misconceptionId: 'band-use-mixed', key: true },
      { band: 'ir', why: 'Infrared is for remotes and heat lamps, not broadcasting.', misconceptionId: 'ir-radio-remote' },
      { band: 'xray', why: 'X-rays are for imaging, not broadcasting.', misconceptionId: 'band-use-mixed' },
    ],
  },
  {
    use: 'physiotherapy lamps that warm sore muscles',
    band: 'ir',
    wrong: [
      { band: 'uv', why: 'Ultraviolet tans and burns the skin; heat lamps give out infrared.', misconceptionId: 'band-use-mixed', key: true },
      { band: 'micro', why: 'Heat lamps glow with infrared from a hot filament, not microwaves.', misconceptionId: 'band-use-mixed' },
      { band: 'xray', why: 'X-rays do not warm muscles; they damage tissue.', misconceptionId: 'all-harmless' },
    ],
  },
  {
    use: 'precise laser surgery that reshapes the cornea of the eye',
    band: 'uv',
    wrong: [
      { band: 'xray', why: 'Eye-surgery lasers use ultraviolet, which can be focused into very narrow beams.', misconceptionId: 'uv-x-confused', key: true },
      { band: 'ir', why: 'The precise cutting lasers for the cornea are ultraviolet.', misconceptionId: 'band-use-mixed' },
      { band: 'gamma', why: 'Gamma rays cannot be focused like a laser and would damage the eye.', misconceptionId: 'all-harmless' },
    ],
  },
  {
    use: 'satellite surveys of the health of crops',
    band: 'ir',
    wrong: [
      { band: 'uv', why: 'Crop surveys use infrared detectors on satellites.', misconceptionId: 'band-use-mixed', key: true },
      { band: 'xray', why: 'X-rays are absorbed by the air and are not used to watch crops.', misconceptionId: 'band-use-mixed' },
      { band: 'gamma', why: 'Gamma rays come from nuclei; satellite crop surveys detect infrared.', misconceptionId: 'band-use-mixed' },
    ],
  },
  {
    use: 'speed guns that time a fast bowler’s delivery',
    band: 'micro',
    wrong: [
      { band: 'radio', why: 'Speed guns are a kind of radar, which uses microwaves.', misconceptionId: 'radio-micro-radar', key: true },
      { band: 'ir', why: 'Speed guns send out and receive microwaves, as radar does.', misconceptionId: 'band-use-mixed' },
      { band: 'visible', why: 'Speed guns use radar, which works with microwaves.', misconceptionId: 'radio-micro-radar' },
    ],
  },
];
const byId = (id: BandId) => BANDS.findIndex((b) => b.id === id);

export const bandUse: Template<McqQuestion> = {
  id: `${CHAPTER}.band-use`,
  chapterId: CHAPTER,
  conceptId: 'spectrum-uses',
  kind: 'mcq',
  difficulty: 'easy',
  learningStage: 'foundation',
  exams: CBSE,
  version: 1,
  marks: 1,
  generate(rng) {
    const u = rng.pick(USES);
    return mcq(rng, {
      prompt: `Which part of the electromagnetic spectrum is used for ${u.use}?`,
      hints: ['Think of how the waves are made and what they do to matter.'],
      working: [{ title: 'Band', text: `${bandName(byId(u.band))} are used for ${u.use}.` }],
      explanation: u.wrong[0]!.why,
      correct: bandName(byId(u.band)),
      errors: u.wrong.map((w) => ({ value: bandName(byId(w.band)), mistake: `Chose ${BANDS[byId(w.band)]!.name}`, why: w.why, misconceptionId: w.misconceptionId, ...(w.key ? { key: true as const } : {}) })),
    });
  },
  verify: (q) => {
    const u = USES.find((x) => q.prompt.includes(`used for ${x.use}?`));
    return Boolean(u) && answerText(q) === bandName(byId(u!.band));
  },
};

const ORDERS = [
  { words: 'increasing wavelength', ascending: true },
  { words: 'decreasing frequency', ascending: true },
  { words: 'decreasing wavelength', ascending: false },
  { words: 'increasing frequency', ascending: false },
] as const;
const listText = (ids: number[]) => cap(ids.map((i) => BANDS[i]!.name).join(', '));
const swap = (xs: number[], a: number, b: number) => xs.map((x, i) => (i === a ? xs[b]! : i === b ? xs[a]! : x));

export const spectrumOrder: Template<McqQuestion> = {
  id: `${CHAPTER}.spectrum-order`,
  chapterId: CHAPTER,
  conceptId: 'em-spectrum',
  kind: 'mcq',
  difficulty: 'medium',
  learningStage: 'practice',
  exams: CBSE,
  version: 1,
  marks: 1,
  generate(rng) {
    const chosen = rng.shuffle(BANDS.map((_, i) => i)).slice(0, 4).sort((a, b) => a - b);
    const order = rng.pick(ORDERS);
    const right = order.ascending ? chosen : [...chosen].reverse();
    const swapName = (xs: number[], a: number, b: number) => `Swapped ${BANDS[xs[a]!]!.name} and ${BANDS[xs[b]!]!.name}`;
    return mcq(rng, {
      prompt: `Which list puts these electromagnetic waves in order of ${order.words}?`,
      hints: ['In order of increasing wavelength: gamma, X-rays, ultraviolet, visible, infrared, microwaves, radio.', 'Frequency runs the opposite way to wavelength.'],
      working: [
        { title: 'Order', text: `Increasing wavelength (and decreasing frequency): ${listText(chosen)}.` },
        { title: 'Answer', text: `In order of ${order.words}: ${listText(right)}.` },
      ],
      explanation: 'All the waves travel at c, so wavelength and frequency always run in opposite directions.',
      correct: listText(right),
      errors: [
        { value: listText([...right].reverse()), mistake: 'Gave the order the wrong way round', why: 'Increasing wavelength is decreasing frequency; the list is reversed.', misconceptionId: 'order-by-frequency', key: true },
        { value: listText(swap(right, 0, 1)), mistake: swapName(right, 0, 1), why: 'These two neighbours are in the wrong order.', misconceptionId: 'pair-swapped' },
        { value: listText(swap(right, 2, 3)), mistake: swapName(right, 2, 3), why: 'These two neighbours are in the wrong order.', misconceptionId: 'pair-swapped' },
        { value: listText(swap(right, 1, 2)), mistake: swapName(right, 1, 2), why: 'These two neighbours are in the wrong order.', misconceptionId: 'pair-swapped' },
      ],
    });
  },
  verify: (q) => {
    const names = (answerText(q) ?? '').split(', ').map((s) => s.toLowerCase());
    const ids = names.map((nm) => BANDS.findIndex((b) => b.name.toLowerCase() === nm));
    const order = ORDERS.find((o) => q.prompt.includes(`order of ${o.words}?`));
    if (!order || ids.length !== 4 || ids.some((i) => i < 0)) return false;
    // Independent route: compare typical wavelengths of the bands named, in the order given.
    const lambdas = ids.map((i) => inside[BANDS[i]!.id][0]!);
    return lambdas.every((l, k) => k === 0 || (order.ascending ? l > lambdas[k - 1]! : l < lambdas[k - 1]!));
  },
};

export const spectrumTemplates = [bandFromWavelength, bandFromFrequency, bandUse, spectrumOrder] as Template[];
