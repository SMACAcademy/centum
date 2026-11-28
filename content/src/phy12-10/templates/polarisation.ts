import type { ExamTag, NumericQuestion } from '@centum/content-schema';
import { fact } from '@centum/facts';
import type { Template } from '@centum/generators';
import { CHAPTER, ENTRANCE, agrees, n, numeric, readNumbers, show } from './kit';

/**
 * Entrance extras (content-plan §3.2 row 10): polarisation (NCERT 10.7, not in the CBSE 2026-27 theory syllabus)
 * and Brewster’s law (not in the 2026-27 reprint; JEE Main and NEET). None of these carries cbse12, and every one is
 * entrance stage, so no CBSE level can draw them.
 */

const MAIN_NEET: ExamTag[] = ['jee-main', 'neet'];
const C = fact('c');
const DEG = Math.PI / 180;

export const malus: Template<NumericQuestion> = {
  id: `${CHAPTER}.malus`,
  chapterId: CHAPTER,
  conceptId: 'polarisation',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'entrance',
  exams: ENTRANCE,
  version: 1,
  marks: 4,
  generate(rng) {
    const I0 = rng.pick([16, 24, 32, 40, 48]);
    const theta = rng.pick([30, 45, 60]);
    const I = (I0 / 2) * Math.cos(theta * DEG) ** 2;
    return numeric({
      prompt: `Unpolarised light of intensity ${I0} W m⁻² falls on a polariser. The light then passes through an analyser whose pass-axis is at ${theta}° to that of the polariser. Find the intensity of the light that emerges.`,
      hints: ['A polaroid passes half of unpolarised light.', 'The analyser then passes cos²θ of the polarised light (Malus’s law).'],
      working: [
        { title: 'Polariser', text: `$I_1 = \\dfrac{I_0}{2} = ${n(I0 / 2)}\\,\\text{W m}^{-2}$` },
        { title: 'Malus’s law', text: `$I = I_1\\cos^2\\theta = ${n(I0 / 2)}\\cos^2${theta}^\\circ$` },
        { title: 'Answer', text: `$I = ${show(I, 2).tex}\\,\\text{W m}^{-2}$` },
      ],
      explanation: 'Only the component of the field along the analyser’s axis, E cos θ, gets through, so the intensity falls as cos²θ.',
      exact: I,
      sig: 2,
      unit: 'W/m²',
      errors: [
        { value: I0 * Math.cos(theta * DEG) ** 2, mistake: 'Forgot the first polariser halves the light', why: 'Unpolarised light vibrates in every direction; a polaroid passes half of it.', misconceptionId: 'malus-forgot-half' },
        { value: (I0 / 2) * Math.cos(theta * DEG), mistake: 'Used cos θ', why: 'cos θ applies to the amplitude; intensity goes as its square.', misconceptionId: 'malus-not-squared' },
        { value: (I0 / 2) * Math.sin(theta * DEG) ** 2, mistake: 'Used sin²θ', why: 'The analyser passes the component along its own axis: cos θ of the amplitude.', misconceptionId: 'malus-sine' },
      ],
    });
  },
  verify: (q) => {
    const [I0, theta] = readNumbers(q.prompt);
    return agrees(q, (I0! / 2) * Math.cos(theta! * DEG) ** 2);
  },
};

export const threePolaroids: Template<NumericQuestion> = {
  id: `${CHAPTER}.three-polaroids`,
  chapterId: CHAPTER,
  conceptId: 'polarisation',
  kind: 'numeric',
  difficulty: 'complex',
  learningStage: 'entrance',
  exams: ENTRANCE,
  version: 1,
  marks: 4,
  generate(rng) {
    const I0 = rng.pick([32, 64, 96, 128]);
    const theta = rng.pick([30, 45, 60]);
    const I = (I0 / 2) * Math.cos(theta * DEG) ** 2 * Math.sin(theta * DEG) ** 2;
    return numeric({
      prompt: `Unpolarised light of intensity ${I0} W m⁻² passes through polaroid P₁ and then polaroid P₃, whose pass-axes are at right angles. A third polaroid P₂ is placed between them with its axis at ${theta}° to that of P₁. Find the intensity that emerges from P₃.`,
      hints: ['P₁ passes half of the unpolarised light.', 'Apply Malus’s law at P₂ (angle θ) and at P₃ (angle 90° − θ).'],
      working: [
        { title: 'After P₁', text: `$I_1 = \\dfrac{I_0}{2} = ${n(I0 / 2)}\\,\\text{W m}^{-2}$` },
        { title: 'After P₂', text: `$I_2 = I_1\\cos^2${theta}^\\circ$` },
        { title: 'After P₃', text: `$I_3 = I_2\\cos^2(90^\\circ - ${theta}^\\circ) = \\dfrac{I_0}{2}\\cos^2\\theta\\sin^2\\theta = \\dfrac{I_0}{8}\\sin^22\\theta$` },
        { title: 'Answer', text: `$I_3 = ${show(I, 2).tex}\\,\\text{W m}^{-2}$` },
      ],
      explanation: 'Crossed polaroids alone pass nothing, but a polaroid between them turns the plane of polarisation part of the way, so some light gets through.',
      exact: I,
      sig: 2,
      unit: 'W/m²',
      errors: [
        { value: I0 * Math.cos(theta * DEG) ** 2 * Math.sin(theta * DEG) ** 2, mistake: 'Forgot that P₁ halves the light', why: 'The first polaroid passes half of unpolarised light.', misconceptionId: 'malus-forgot-half' },
        { value: (I0 / 2) * Math.cos(theta * DEG) ** 2, mistake: 'Stopped after P₂', why: 'P₃ is at 90° − θ to P₂ and passes only cos²(90° − θ) = sin²θ of that.', misconceptionId: 'third-polaroid-ignored' },
        { value: 0, mistake: 'Thought crossed polaroids always block the light', why: 'With P₂ between them, the light reaching P₃ is no longer at right angles to its axis.', misconceptionId: 'crossed-always-dark' },
      ],
    });
  },
  verify: (q) => {
    const [I0, theta] = readNumbers(q.prompt);
    return agrees(q, (I0! / 8) * Math.sin(2 * theta! * DEG) ** 2);
  },
};

export const brewsterAngle: Template<NumericQuestion> = {
  id: `${CHAPTER}.brewster-angle`,
  chapterId: CHAPTER,
  conceptId: 'brewster',
  kind: 'numeric',
  difficulty: 'easy',
  learningStage: 'entrance',
  exams: MAIN_NEET,
  version: 1,
  marks: 4,
  generate(rng) {
    const iB = rng.pick([53, 54, 56, 57, 58, 59, 61, 62]);
    const r = 90 - iB;
    return numeric({
      prompt: `Light in air is reflected from a flat transparent surface. The reflected light is completely plane-polarised when the angle of incidence is ${iB}°. Find the angle of refraction at this angle of incidence.`,
      hints: ['At Brewster’s angle the reflected and refracted rays are at right angles.', 'So i_B + r = 90°.'],
      working: [
        { title: 'Brewster', text: 'Reflected ray ⟂ refracted ray, so $i_B + r = 90^\\circ$' },
        { title: 'Answer', text: `$r = 90^\\circ - ${iB}^\\circ = ${r}^\\circ$` },
      ],
      explanation: 'This follows from tan i_B = n together with Snell’s law: sin i_B = n sin r gives sin r = cos i_B.',
      exact: r,
      sig: 2,
      unit: '°',
      errors: [{ value: iB, mistake: 'Took the angle of refraction equal to the angle of incidence', why: 'The light bends towards the normal on entering the denser medium; at Brewster’s angle r = 90° − i_B.', misconceptionId: 'brewster-r-equals-i' }],
    });
  },
  verify: (q) => {
    const [iB] = readNumbers(q.prompt);
    // Re-solve with Snell’s law and tan i_B = n: sin r = sin i_B / n.
    const nn = Math.tan(iB! * DEG);
    return agrees(q, Math.asin(Math.sin(iB! * DEG) / nn) / DEG);
  },
};

/** [Brewster angle in degrees, its tangent to 3 figures, the surface]: indices a real glass or water has (house rules §16). */
const TANGENTS: [number, number, string][] = [
  [56.3, 1.5, 'glass'],
  [54.5, 1.4, 'glass'],
  [59, 1.66, 'glass'],
  [58, 1.6, 'glass'],
  [53.1, 1.33, 'water'],
  [60, 1.73, 'glass'],
];

export const brewsterSpeed: Template<NumericQuestion> = {
  id: `${CHAPTER}.brewster-speed`,
  chapterId: CHAPTER,
  conceptId: 'brewster',
  kind: 'numeric',
  difficulty: 'complex',
  learningStage: 'entrance',
  exams: MAIN_NEET,
  version: 2,
  marks: 4,
  generate(rng) {
    const [iB, tan, surface] = rng.pick(TANGENTS);
    const v = C.value / tan;
    return numeric({
      prompt: `Light in air reflected from a ${surface} surface is completely plane-polarised when the angle of incidence is ${iB.toFixed(1)}°. Taking tan ${iB.toFixed(1)}° = ${tan.toFixed(2)} and $${C.tex}$, find the speed of light in the ${surface}.`,
      hints: ['Brewster’s law: n = tan i_B.', 'Then v = c/n.'],
      working: [
        { title: 'Brewster’s law', text: `$n = \\tan i_B = ${tan.toFixed(2)}$` },
        { title: 'Speed', text: `$v = \\dfrac{c}{n} = \\dfrac{3\\times10^{8}}{${tan.toFixed(2)}}$` },
        { title: 'Answer', text: `$v = ${show(v, 2).tex}\\,\\text{m s}^{-1}$` },
      ],
      explanation: 'The angle at which reflection polarises completely measures the refractive index directly.',
      exact: v,
      sig: 2,
      unit: 'm/s',
      unitChoices: ['m/s', 'km/s'],
      errors: [{ value: C.value * tan, mistake: 'Multiplied c by tan i_B', why: 'n = tan i_B and v = c/n, so divide.', misconceptionId: 'brewster-speed-multiplied' }],
    });
  },
  verify: (q) => {
    const [, , tan, cc] = readNumbers(q.prompt);
    return agrees(q, cc! / tan!);
  },
};

export const polarisationTemplates = [malus, threePolaroids, brewsterAngle, brewsterSpeed] as Template[];
