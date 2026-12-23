import type { ChapterPack, ExamTag, McqQuestion } from '@centum/content-schema';
import { CH } from './concepts';

/**
 * Lessons for XI-9 Mechanical Properties of Fluids: the teaching blocks and one check per concept. There is room for
 * one lab block in each (docs/chapters/physics-11-09.md names the lab mode). The pressure at a depth, Bernoulli's
 * equation, Torricelli's law, the terminal velocity, the excess pressure in a drop and the capillary rise are storyboards
 * whose marks equal their exam notes' and their long answers' or ordering item's. Critical velocity is an original lesson
 * for the CBSE line. No number here is a case, or the ratio of a case, that a generator can draw or a hand-written
 * question sets. Checked against the 2026-27 reprint, whose wording, examples and figures are not used (ADR 0005).
 */

type CheckBody = Omit<McqQuestion, 'id' | 'templateId' | 'chapterId' | 'conceptId' | 'kind' | 'difficulty' | 'learningStage' | 'exams' | 'marks'>;
const IDS = ['a', 'b', 'c', 'd'] as const;
const ALL: ExamTag[] = ['cbse11', 'jee-main', 'jee-adv', 'neet'];
/** Critical velocity: not named by JEE Advanced. */
const NO_ADVANCED: ExamTag[] = ['cbse11', 'jee-main', 'neet'];
/** Buoyancy: named by JEE Advanced alone. */
const ADVANCED: ExamTag[] = ['jee-adv'];

/** A check is written with the right answer first; it is moved to position k mod 4, so answers are spread over a to d. */
const check = (k: number, conceptId: string, q: CheckBody, exams: ExamTag[] = ALL): { type: 'check'; question: McqQuestion } => {
  const [right, ...wrong] = [q.options.find((o) => o.id === q.answer)!, ...q.options.filter((o) => o.id !== q.answer)];
  const ordered = [...wrong.slice(0, k % 4), right!, ...wrong.slice(k % 4)];
  const relabel = new Map(ordered.map((o, i) => [o.id, IDS[i]!]));
  return {
    type: 'check',
    question: {
      id: `chk:${CH}:${String(k).padStart(2, '0')}`,
      templateId: null,
      chapterId: CH,
      conceptId,
      kind: 'mcq',
      difficulty: 'easy',
      learningStage: 'foundation',
      exams,
      marks: 1,
      ...q,
      options: ordered.map((o, i) => ({ id: IDS[i]!, text: o.text })),
      answer: relabel.get(q.answer)!,
      errors: q.errors.map((e) => ({ ...e, value: relabel.get(e.value)! })),
    },
  };
};

export const lessons: ChapterPack['lessons'] = [
  {
    conceptId: 'fluid-pressure',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.tank`, mode: 'pressure' },
      {
        type: 'text',
        md: 'Liquids and gases are **fluids**: they flow, because at rest they cannot hold out against a force along their surface. So a fluid at rest presses on every surface **at right angles**. The force on each unit of area is the **pressure**, $$P = \\dfrac{F}{A},$$ in N/m² or pascal (Pa). Pressure is a **scalar**: at one point of a fluid at rest it is the same whichever way a small surface there is turned.\n\nThe **density** ρ is mass per unit volume; water has 1000 kg/m³. The relative density of a substance is its density divided by that of water at 4 °C, a pure number.\n\nThe same formula holds for solids that stand on a floor: the force is the **weight** mg, and the area is that of **all** the supports together.',
      },
      {
        type: 'storyboard',
        id: 'sb-depth',
        title: 'Why the pressure grows with depth: P = P₀ + ρgh',
        steps: [
          { md: '**Cut out a column in thought**: an upright column of the liquid at rest, with a base of area A at the depth h and its top at the free surface. The air presses on the top with P₀, the liquid below pushes up on the base with P.', changed: ['h', 'A', 'P₀', 'P'] },
          { md: '**Its weight.** The volume is Ah, so the mass is ρAh and the weight is ρAhg. The forces on its sides are horizontal and cancel.', changed: ['ρAhg'], marks: 1 },
          { md: '**Balance.** The column is at rest, so the forces up and down are equal: $PA = P_0A + \\rho Ahg$.', changed: ['PA', 'P₀A'], marks: 1 },
          { md: '**Divide by A**: $P = P_0 + \\rho gh$. The area has gone: only the **depth below the free surface** counts, not the shape of the vessel or the amount of liquid.', changed: ['P = P₀ + ρgh'], marks: 1 },
        ],
      },
      {
        type: 'text',
        md: '**Absolute and gauge.** P is the **absolute** pressure. The excess over the atmosphere, $P - P_0 = \\rho gh$, is the **gauge** pressure; most instruments read zero in open air and show this. The atmosphere presses with about 1.01 × 10⁵ Pa (1 atm).\n\n**Barometer.** A long tube is filled with mercury and turned over in a dish of mercury. The space left at its top is almost empty, so its pressure is nearly zero, and $P_0 = \\rho gh$ with h about 76 cm. The air outside holds the column up.\n\n**Manometer.** A U-tube with a liquid: one arm goes to a gas, the other is open. At one level **of the same liquid** the pressures are equal. If the open arm stands higher by h, the gas has $P = P_0 + \\rho gh$; if it stands lower, $P = P_0 - \\rho gh$.',
      },
      {
        type: 'example',
        title: 'Worked examples',
        md: '**Four feet.** A 60 kg fridge stands on four feet of 5 cm² each. $F = 60\\times9.8 = 588$ N on $20\\times10^{-4}\\ \\text{m}^2$, so $P = 2.94\\times10^5$ Pa.\n\n**A diver 15 m down in a lake.** Gauge pressure: $1000\\times9.8\\times15 = 1.47\\times10^5$ Pa. Absolute: $1.01\\times10^5 + 1.47\\times10^5 = 2.48\\times10^5$ Pa. If a gauge at the bottom of a kerosene tank (800 kg/m³) shows 23.52 kPa, the depth is $\\dfrac{23520}{800\\times9.8} = 3$ m.\n\n**Oil on water in a U-tube.** 20 cm of oil stands 3 cm higher than the water in the other arm. At the level where the oil ends, 20 cm of oil balance 17 cm of water: $\\rho = 1000\\times\\dfrac{17}{20} = 850\\ \\text{kg/m}^3$.\n\n**A gas.** The mercury (13 600 kg/m³) in the open arm stands 5 cm higher: $\\rho gh = 13600\\times9.8\\times0.05 = 6664$ Pa, so $P = 1.01\\times10^5 + 6664 = 1.08\\times10^5$ Pa.',
      },
      check(1, 'fluid-pressure', {
        prompt: 'A little air leaks into the space above the mercury in a barometer. The pressure of the atmosphere does not change. What does the barometer do?',
        options: [
          { id: 'a', text: 'It reads too low, because the air inside presses the mercury down.' },
          { id: 'b', text: 'It reads too high, because the air inside draws more mercury up.' },
          { id: 'c', text: 'It reads the same, because only the length of the tube counts.' },
          { id: 'd', text: 'It falls to zero at once, because the vacuum that held the mercury up is gone.' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['Which two pressures hold the mercury in balance at the level of the dish?'],
        working: [{ title: 'Balance at the dish', text: 'Pressure of the air inside + ρgh = P₀. If the first term is no longer zero, h is smaller.' }],
        explanation: 'The atmosphere outside holds the column up; anything inside the tube works against it.',
        errors: [
          { value: 'b', mistake: 'Thought that air above the mercury lifts it', why: 'The leaked air presses on the top of the column, so it pushes the mercury down.', misconceptionId: 'trapped-air-up' },
          { value: 'c', mistake: 'Thought that the air above the mercury has no effect', why: 'The reading is the height of the column, and that height depends on the pressure above it.', misconceptionId: 'trapped-air-up' },
          { value: 'd', mistake: 'Thought that the empty space holds the mercury up', why: 'A vacuum does not pull. The air outside still pushes up much more than the little air inside pushes down.', misconceptionId: 'pulled-by-vacuum', key: true },
        ],
      }),
      { type: 'exam', md: 'The derivation of $P = P_0 + \\rho gh$ earns **3 marks**: the weight of the column, the balance of forces, the result. Say in every answer whether a pressure is absolute or gauge. In a U-tube, compare the two arms at the **lowest level where the liquids meet**; levels in two different liquids cannot be compared.' },
    ],
  },
  {
    conceptId: 'pascals-law',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.flow`, mode: 'lift' },
      {
        type: 'text',
        md: '**Pascal’s law**: a change of pressure put on an enclosed fluid at rest is passed on **undiminished** to every part of the fluid and to the walls of the vessel. It acts at right angles to every surface.\n\nPush a small piston of area A₁ with the force F₁. The extra pressure F₁/A₁ is then everywhere in the liquid, also under a large piston of area A₂ at the same level. So $$\\dfrac{F_1}{A_1} = \\dfrac{F_2}{A_2}, \\qquad F_2 = F_1\\,\\dfrac{A_2}{A_1}.$$ The **pressure** is passed on, not the force: a larger area gets a larger force. For round pistons the area goes as the **square** of the diameter.',
      },
      {
        type: 'why',
        md: '**Is this a free gain?** No. The liquid that leaves the small cylinder enters the large one, so the two volumes are equal: $$A_1x_1 = A_2x_2.$$ The large piston moves less, in the same ratio in which its force is larger. Work in: $F_1x_1$. Work out: $F_2x_2 = F_1\\dfrac{A_2}{A_1}\\cdot x_1\\dfrac{A_1}{A_2} = F_1x_1$. A hydraulic machine changes a small force over a long path into a large force over a short one, as a lever does.\n\n**Several pistons.** In the brakes of a car one master piston sends its pressure to all the wheels. The pressure is not divided among them: each wheel piston feels all of it. So all wheels brake together, each with the force (pressure) × (its own area).',
      },
      {
        type: 'example',
        title: 'Worked examples',
        md: '**A lift.** The pistons have diameters of 3 cm and 21 cm. A car of 1000 kg stands on the large one. The diameters are as 1 : 7, so the areas are as 1 : 49. The force on the small piston is $\\dfrac{1000\\times9.8}{49} = 200$ N. To raise the car by 1 cm, the small piston must move 49 cm in all.\n\n**A brake.** The pedal pushes a master piston of 4 cm² with 100 N. The extra pressure is $\\dfrac{100}{4\\times10^{-4}} = 2.5\\times10^5$ Pa. Each wheel piston of 10 cm² is pushed with $2.5\\times10^5\\times10\\times10^{-4} = 250$ N.',
      },
      check(2, 'pascals-law', {
        prompt: 'In a hydraulic press the area of the large piston is 12 times that of the small one. The small piston is pushed in by 36 cm. How far does the large piston rise?',
        options: [
          { id: 'a', text: '3 cm' },
          { id: 'b', text: '432 cm' },
          { id: 'c', text: '36 cm' },
          { id: 'd', text: '0.25 cm' },
        ],
        answer: 'a',
        conventions: ['The liquid cannot be compressed, and none of it leaks.'],
        hints: ['How much liquid moves over?'],
        working: [{ title: 'Equal volumes', text: '$A\\times36 = 12A\\times x$, so $x = 3$ cm.' }],
        explanation: 'The force is 12 times as large and the distance 12 times as small.',
        errors: [
          { value: 'b', mistake: 'Let the larger piston move farther', why: 'The same volume spread over a larger area gives a shorter column.', misconceptionId: 'travel-inverted', key: true },
          { value: 'c', mistake: 'Let both pistons move equally far', why: 'The volumes are equal, not the distances.', misconceptionId: 'same-travel' },
          { value: 'd', mistake: 'Squared the ratio of the areas', why: 'You square a ratio of diameters. Here the ratio of the areas is given: divide by 12 once.', misconceptionId: 'area-squared-again' },
        ],
      }),
      { type: 'exam', md: 'State the law with the words “enclosed” and “undiminished”. The principle of a hydraulic lift earns **3 marks**: the law, equal pressures under both pistons, and the force multiplied by the ratio of the areas. A labelled sketch with A₁, F₁, A₂ and F₂ helps. If diameters are given, square their ratio.' },
    ],
  },
  {
    conceptId: 'buoyancy',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.tank`, mode: 'floating' },
      {
        type: 'text',
        md: '**For JEE Advanced.** The bottom of a body in a liquid is deeper than its top, so the liquid presses harder from below. The result is an upward force, the **upthrust** or buoyant force: $$F_B = \\rho_l\\,V_{under}\\,g,$$ the weight of the liquid **displaced** (Archimedes’ principle). $V_{under}$ is only the volume below the surface, and $\\rho_l$ is the density of the **liquid**, not of the body.\n\n- A body that lies under the liquid displaces its own **volume**.\n- A body that floats displaces its own **weight** of liquid.\n\nFor a floating body $\\rho_bVg = \\rho_lV_{under}g$, so the fraction under the surface is $\\rho_b/\\rho_l$.',
      },
      {
        type: 'why',
        md: '**Why the weight of the displaced liquid?** Replace the body in thought by liquid of the same shape. This liquid would stay at rest, so the liquid around it must hold up exactly its weight. The liquid around does not know what is inside the shape, so it pushes the body with the same force.\n\n**Two liquids.** The argument works for each part: a block at the boundary of two liquids is held up by the weight of **both** displaced parts.\n\n**An accelerating lift.** In a lift that accelerates upward with a, everything in it behaves as if g were g + a. Put this value both in the weight of a body and in the pressure of the liquid.',
      },
      {
        type: 'example',
        title: 'Worked examples',
        md: '**Weighing in a liquid.** A stone weighs 6 N in air, 4 N under water and 4.4 N under another liquid. The upthrusts are 2 N and 1.6 N. V and g are the same, so the densities are as the upthrusts: $\\rho = 1000\\times\\dfrac{1.6}{2} = 800\\ \\text{kg/m}^3$. The stone itself has $1000\\times\\dfrac{6}{2} = 3000\\ \\text{kg/m}^3$.\n\n**At a boundary.** Oil (800 kg/m³) lies on water. A block of 900 kg/m³ floats between them, with the fraction f of its volume in the water: $900 = 1000f + 800(1 - f)$, so $f = \\dfrac{100}{200} = 0.5$. Without the oil, 0.9 of it would be under water.',
      },
      check(
        3,
        'buoyancy',
        {
          prompt: 'A cube of ice floats in a glass of water, filled to the brim. The ice melts completely. What happens to the water level?',
          options: [
            { id: 'a', text: 'It stays the same.' },
            { id: 'b', text: 'It rises, and water runs over the brim.' },
            { id: 'c', text: 'It falls below the brim.' },
            { id: 'd', text: 'It rises for a large cube and falls for a small one.' },
          ],
          answer: 'a',
          conventions: ['The temperature of the water stays the same. The ice is pure and holds no air.'],
          hints: ['How much water does the floating ice displace?', 'How much water does the ice become?'],
          working: [{ title: 'Compare two volumes', text: 'The floating ice displaces water of its own weight. The melted ice is water of the same weight, so it fills exactly the space that was displaced.' }],
          explanation: 'With a stone frozen into the ice the answer would be different.',
          errors: [
            { value: 'b', mistake: 'Added the melted ice to the water', why: 'The ice was already taking up space in the water: just as much as the melted ice needs.', misconceptionId: 'ice-raises-level', key: true },
            { value: 'c', mistake: 'Thought only of the shrinking of the ice', why: 'The ice does shrink, but part of it was above the surface and did not count for the level.', misconceptionId: 'ice-lowers-level' },
            { value: 'd', mistake: 'Let the size of the cube decide', why: 'A floating cube of any size displaces its own weight of water.', misconceptionId: 'size-of-ice' },
          ],
        },
        ADVANCED,
      ),
      { type: 'exam', md: 'JEE Advanced combines the upthrust with other forces. Draw the body, mark the weight and **one upthrust for each liquid**, then use equilibrium or the second law. Questions about a level come down to one comparison: the volume displaced before and after. CBSE uses the upthrust only for a falling ball (Stokes’ law).' },
    ],
  },
  {
    conceptId: 'continuity',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.flow`, mode: 'pipe' },
      {
        type: 'text',
        md: 'In **steady flow** the velocity at each fixed point stays the same in time. It may differ from point to point: a particle can speed up on its way.\n\nA **streamline** is a curve whose tangent at every point gives the direction of the velocity there. In steady flow it is also the path of the particles. A bundle of streamlines forms a **tube of flow**: no liquid crosses its sides. Where the streamlines are close together, the flow is fast. In the lab above, narrow the throat and compare the two areas and the two speeds.\n\nAbove a certain speed the flow loses its order: eddies form, and the velocity at a point changes all the time. This is **turbulent flow**; a mountain stream among rocks shows it.',
      },
      {
        type: 'why',
        md: '**The equation of continuity.** In the time Δt the liquid at a section of area A₁ moves on by $v_1\\Delta t$, so the mass $\\rho A_1v_1\\Delta t$ goes in. At another section $\\rho A_2v_2\\Delta t$ comes out. Nothing is stored in between and nothing leaks, so the two are equal. For a liquid that cannot be compressed ρ is the same: $$A_1v_1 = A_2v_2 = \\text{constant}.$$ Av is the **volume per second**, or rate of flow, in m³/s. It is a conservation of mass.\n\nIf the pipe **branches**, or ends in many holes, the flow is shared: $A_1v_1$ = the sum of Av over **all** the branches.',
      },
      {
        type: 'example',
        title: 'Worked examples',
        md: '**A pipe that narrows.** Water moves at 1.6 m/s in a pipe of diameter 3 cm, and then enters a part of diameter 2 cm. $v_2 = 1.6\\times\\left(\\dfrac{3}{2}\\right)^2 = 3.6$ m/s. The rate of flow is $3.14\\times(1.5\\times10^{-2})^2\\times1.6 = 1.13\\times10^{-3}\\ \\text{m}^3/\\text{s}$, or 1.13 litres per second, in both parts.\n\n**A shower.** A pipe of diameter 2 cm brings water at 0.6 m/s to a head with 80 holes of diameter 1 mm. The areas are as the squares of the diameters: $v = 0.6\\times\\dfrac{20^2}{80\\times1^2} = 0.6\\times5 = 3.0$ m/s.',
      },
      check(4, 'continuity', {
        prompt: 'Water flows at the speed v through a pipe of cross-section A. The pipe divides into two equal branches, each of cross-section A/5, and both are full. What is the speed of the water in each branch?',
        options: [
          { id: 'a', text: '2.5v' },
          { id: 'b', text: '5v' },
          { id: 'c', text: '0.4v' },
          { id: 'd', text: 'v' },
        ],
        answer: 'a',
        conventions: ['The flow is steady, and water cannot be compressed.'],
        hints: ['What is the total area of the branches?'],
        working: [{ title: 'Continuity', text: '$Av = 2\\times\\dfrac{A}{5}\\times v\'$, so $v\' = 2.5v$.' }],
        explanation: 'Each branch carries half of the water through a fifth of the area.',
        errors: [
          { value: 'b', mistake: 'Counted one branch only', why: 'The water is shared by two branches; each carries half of it.', misconceptionId: 'branches-forgotten', key: true },
          { value: 'c', mistake: 'Turned the ratio of the areas upside down', why: 'The total area has become smaller, so the water must be faster.', misconceptionId: 'continuity-inverted' },
          { value: 'd', mistake: 'Kept the same speed', why: 'Steady flow keeps Av the same along the pipe, not v.', misconceptionId: 'speed-same-everywhere' },
        ],
      }),
      { type: 'exam', md: 'Define a streamline with the word **tangent**. Give two properties of streamline flow: the velocity at a point does not change with time, and there is only one direction of flow at each point. In numericals write $A_1v_1 = A_2v_2$ first, square the ratio of the diameters, and count all holes or branches.' },
    ],
  },
  {
    conceptId: 'bernoulli',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.flow`, mode: 'pipe' },
      {
        type: 'text',
        md: 'Water in a level pipe that gets narrower speeds up. Something must push it: the pressure behind must be larger than the pressure in front. So **where the speed is higher, the pressure is lower** (at the same height). In the lab above, now watch the two tubes: the water stands lower over the throat.\n\n**Bernoulli’s principle**: along a streamline $$P + \\tfrac{1}{2}\\rho v^2 + \\rho gh = \\text{constant}.$$ Each term is an energy per unit volume, in J/m³ = Pa: pressure, kinetic energy, potential energy; h is the height above any chosen level.\n\n**It holds only if** the flow is steady, the fluid cannot be compressed, and its viscosity is so small that no energy turns into heat. It does not hold for turbulent flow. For a fluid at rest it gives back $P_1 - P_2 = \\rho g(h_2 - h_1)$.',
      },
      {
        type: 'storyboard',
        id: 'sb-bernoulli',
        title: 'Deriving Bernoulli’s equation',
        steps: [
          { md: '**Set-up.** A pipe rises and changes its width. At end 1: area A₁, speed v₁, pressure P₁, height h₁. At end 2: A₂, v₂, P₂, h₂. In the time Δt the same volume $\\Delta V = A_1v_1\\Delta t = A_2v_2\\Delta t$ enters at 1 and leaves at 2.', changed: ['A₁, v₁, P₁, h₁', 'A₂, v₂, P₂, h₂', 'ΔV'], marks: 1 },
          { md: '**Work of the pressures.** At 1 the fluid behind does the work $P_1A_1v_1\\Delta t = P_1\\Delta V$. At 2 our fluid pushes against P₂, so the work on it is $-P_2\\Delta V$. Total: $(P_1 - P_2)\\Delta V$.', changed: ['(P₁ − P₂)ΔV'], marks: 1 },
          { md: '**Change of kinetic energy.** The mass $\\rho\\Delta V$ has the speed v₂ in place of v₁: $\\Delta K = \\tfrac{1}{2}\\rho\\Delta V(v_2^2 - v_1^2)$.', changed: ['ΔK'], marks: 1 },
          { md: '**Change of potential energy.** The same mass is now at h₂ in place of h₁: $\\Delta U = \\rho g\\Delta V(h_2 - h_1)$.', changed: ['ΔU'], marks: 1 },
          { md: '**Work = ΔK + ΔU.** Divide by ΔV and sort: $P_1 + \\tfrac{1}{2}\\rho v_1^2 + \\rho gh_1 = P_2 + \\tfrac{1}{2}\\rho v_2^2 + \\rho gh_2$.', changed: ['P + ½ρv² + ρgh = constant'], marks: 1 },
        ],
      },
      {
        type: 'example',
        title: 'Worked examples',
        md: '**A level pipe.** Water moves at 2 m/s where the absolute pressure is 1.60 × 10⁵ Pa, and at 4 m/s in a narrower part. The pressure falls by $\\tfrac{1}{2}\\times1000\\times(16 - 4) = 6000$ Pa, to 1.54 × 10⁵ Pa. Square each speed first: (4 − 2)² would give 4, not 12.\n\n**Up and narrower.** Water enters at 1 m/s and 2.50 × 10⁵ Pa, rises 4 m and flows on through half the area. Continuity: 2 m/s. $P_2 = 2.50\\times10^5 - \\tfrac{1}{2}\\times1000\\times(4 - 1) - 1000\\times9.8\\times4 = 250000 - 1500 - 39200 = 2.09\\times10^5$ Pa.\n\n**Air between two bodies.** Blow a fast stream of air through a gap: the pressure in the gap falls below that of the still air outside.',
      },
      check(5, 'bernoulli', {
        prompt: 'Water flows steadily down through an upright pipe that has the same width everywhere and is always full. Compare a lower point of the pipe with a higher one.',
        options: [
          { id: 'a', text: 'The speed is the same, and the pressure is higher.' },
          { id: 'b', text: 'The speed is higher, and the pressure is the same.' },
          { id: 'c', text: 'The speed is the same, and the pressure is lower.' },
          { id: 'd', text: 'The speed is the same, and the pressure is the same.' },
        ],
        answer: 'a',
        conventions: ['Ignore viscosity.'],
        hints: ['First use continuity for the speed.', 'Then see which terms of Bernoulli’s equation change.'],
        working: [{ title: 'Two laws', text: 'Same area, so the same speed. In P + ½ρv² + ρgh the second term is the same and the third is smaller lower down, so P is larger there.' }],
        explanation: 'The walls of the pipe do not let the water stretch out, so it cannot fall freely.',
        errors: [
          { value: 'b', mistake: 'Let the water speed up as in a free fall', why: 'The pipe stays full, so the same volume passes the same area in each second: v cannot change.', misconceptionId: 'falls-faster-in-pipe', key: true },
          { value: 'c', mistake: 'Used the wrong sign for the height', why: 'Lower down, ρgh is smaller, so P must be larger to keep the sum the same.', misconceptionId: 'height-sign' },
          { value: 'd', mistake: 'Left out the change of height', why: 'Only the speed term is unchanged. The potential energy of each cubic metre becomes smaller on the way down.', misconceptionId: 'height-ignored' },
        ],
      }),
      { type: 'exam', md: 'The derivation earns **5 marks**: the equal volumes, the work of the pressures, ΔK, ΔU, and the final equation. State the conditions (steady, no compression, no viscosity). For a short question “why does the pressure fall in the narrow part?” name **both** steps: continuity gives a higher speed, Bernoulli’s equation then a lower pressure.' },
    ],
  },
  {
    conceptId: 'bernoulli-uses',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.flow`, mode: 'efflux' },
      {
        type: 'storyboard',
        id: 'sb-efflux',
        title: 'Torricelli’s law: the speed of efflux',
        steps: [
          { md: '**Set-up.** A wide open tank has a small hole in its side, at the depth h below the surface. Point 1 is on the surface, point 2 in the jet just outside the hole. Both are open to the air: $P_1 = P_2 = P_0$.', changed: ['h', 'P₀'] },
          { md: '**The surface is nearly at rest.** The hole is small and the tank is wide, so by continuity v₁ is far smaller than v₂: take $v_1\\approx0$.', changed: ['v₁ ≈ 0'], marks: 1 },
          { md: '**Bernoulli’s equation** from 1 to 2, with heights measured from the hole: $P_0 + \\rho gh = P_0 + \\tfrac{1}{2}\\rho v^2$.', changed: ['ρgh', '½ρv²'], marks: 1 },
          { md: '**Result**: $v = \\sqrt{2gh}$. P₀ and ρ have cancelled. It is the speed of a body that falls freely through h.', changed: ['v = √(2gh)'], marks: 1 },
        ],
      },
      {
        type: 'text',
        md: '**Range of the jet.** The water leaves horizontally and then falls like any projectile. From a height y above the ground it falls for $t = \\sqrt{2y/g}$, so $x = vt = 2\\sqrt{hy}$.\n\n**Venturi tube.** A pipe with a narrow throat. The throat is fast, so its pressure is lower. From $A_1v_1 = A_2v_2$ and $P_1 - P_2 = \\tfrac{1}{2}\\rho(v_2^2 - v_1^2)$ the fall of pressure gives the speed in the pipe. Spray bottles suck up liquid with the same effect.\n\n**Dynamic lift.** Air flows faster over the upper side of a wing than along the lower side. The wing is shaped and tilted so that the streamlines crowd together above it. The pressure is lower above, so the wing is lifted by $F = \\tfrac{1}{2}\\rho(v_1^2 - v_2^2)A$. \n\n**A ball without spin** has the same speeds, and so the same pressures, above and below: no lift. A **spinning ball** drags air round with it. On the side where this air moves the same way as the air that streams past, the speeds add; on the other side they subtract. The ball is pushed to the side with the **faster** air (**Magnus effect**).',
      },
      {
        type: 'example',
        title: 'Worked examples',
        md: '**Efflux.** A small hole is 22.5 cm below the surface: $v = \\sqrt{2\\times9.8\\times0.225} = \\sqrt{4.41} = 2.1$ m/s.\n\n**A wing.** Air at 80 m/s above and 70 m/s below a wing of 15 m², density 1.2 kg/m³: $\\tfrac{1}{2}\\times1.2\\times(6400 - 4900) = 900$ Pa, so the lift is $900\\times15 = 13500$ N.\n\n**Entrance: range.** A hole is 0.9 m below the surface and 1.6 m above the ground: $x = 2\\sqrt{0.9\\times1.6} = 2.4$ m.\n\n**Entrance: Venturi tube.** Sections of 20 cm² and 5 cm², water, fall of pressure 1200 Pa. $v_2 = 4v_1$, so $1200 = \\tfrac{1}{2}\\times1000\\times(16 - 1)v_1^2$ and $v_1 = 0.4$ m/s.',
      },
      check(6, 'bernoulli-uses', {
        prompt: 'Water comes out of a small hole near the bottom of a wide open tank with the speed v. The level sinks until the depth of the hole below the surface is one ninth of its first value. With what speed does the water come out now?',
        options: [
          { id: 'a', text: 'v/3' },
          { id: 'b', text: 'v/9' },
          { id: 'c', text: 'v' },
          { id: 'd', text: '3v' },
        ],
        answer: 'a',
        conventions: ['Ignore viscosity.'],
        hints: ['How does the speed of efflux depend on the depth?'],
        working: [{ title: 'Ratio', text: '$v\\propto\\sqrt{h}$, and $\\sqrt{1/9} = 1/3$.' }],
        explanation: 'That is why a tank empties more and more slowly.',
        errors: [
          { value: 'b', mistake: 'Took the speed as proportional to the depth', why: 'v² is proportional to h, so v goes as the square root of h.', misconceptionId: 'root-forgotten', key: true },
          { value: 'c', mistake: 'Kept the speed the same', why: 'The hole is the same, but less water stands above it.', misconceptionId: 'speed-fixed' },
          { value: 'd', mistake: 'Made the jet faster for a lower level', why: 'A lower level means a smaller pressure behind the hole.', misconceptionId: 'level-inverted' },
        ],
      }),
      { type: 'exam', md: 'Torricelli’s law earns **3 marks**: v₁ ≈ 0 with its reason, Bernoulli’s equation, the result. For dynamic lift write three short links: speeds different, pressures different, force towards the lower pressure. h is always the depth **below the surface**, never the height above the base.' },
    ],
  },
  {
    conceptId: 'viscosity',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.flow`, mode: 'shear' },
      {
        type: 'text',
        md: 'Honey pours slowly, water fast. In a flowing fluid one layer slides over the next, and each drags on the other. This internal friction is **viscosity**. The layer that touches a surface sticks to it, so it has the velocity of the surface.\n\nPut a liquid of thickness l between a fixed plate and a plate of area A, and move the upper plate with the velocity v. The layers in between have all speeds from 0 to v, in equal steps. The steady force needed is $$F = \\eta A\\,\\dfrac{v}{l}.$$ η is the **coefficient of viscosity**: shearing stress F/A divided by the strain rate v/l. Its SI unit is the **pascal second**, Pa s = N s/m² = kg/(m s), also called poiseuille (Pl); dimensions $[\\text{ML}^{-1}\\text{T}^{-1}]$.',
      },
      {
        type: 'table',
        caption: 'Solid and fluid under a shearing force',
        head: ['', 'Solid', 'Fluid'],
        rows: [
          ['What the stress depends on', 'the strain x/l', 'the strain rate v/l'],
          ['Constant of the material', 'shear modulus, in Pa', 'viscosity, in Pa s'],
          ['Under a steady force', 'is deformed and then rests', 'goes on flowing'],
          ['Effect of heating', 'gets less stiff', 'liquid: η falls; gas: η grows'],
        ],
      },
      {
        type: 'example',
        title: 'Worked examples',
        md: '**A plate on oil.** A plate of 300 cm² moves at 0.2 m/s on a film 1.5 mm thick; η = 0.6 Pa s. $F = 0.6\\times300\\times10^{-4}\\times\\dfrac{0.2}{1.5\\times10^{-3}} = 2.4$ N.\n\n**Entrance: a block on a slope.** A 2 kg block slides steadily at 0.14 m/s down a slope of 30° on an oil film 1 mm thick; its lower face has 1000 cm². Along the slope $mg\\sin30^\\circ = 9.8$ N balances the viscous force: $9.8 = \\eta\\times0.1\\times\\dfrac{0.14}{10^{-3}}$, so η = 0.7 Pa s. At a steady velocity the net force is zero, although the block moves.',
      },
      check(7, 'viscosity', {
        prompt: 'A plate is pulled steadily over a layer of oil; the force is F. The same plate is now pulled 3 times as fast over a layer of the same oil that is 3 times as thick. What force is needed?',
        options: [
          { id: 'a', text: 'F' },
          { id: 'b', text: '9F' },
          { id: 'c', text: '3F' },
          { id: 'd', text: 'F/3' },
        ],
        answer: 'a',
        conventions: ['The flow in the oil is laminar both times.'],
        hints: ['Which quantity in F = ηAv/l changes, and which stays?'],
        working: [{ title: 'Velocity gradient', text: '$\\dfrac{3v}{3l} = \\dfrac{v}{l}$: the oil is sheared at the same rate, so the force is the same.' }],
        explanation: 'The viscous force depends on how fast neighbouring layers slide over each other, not on the speed of the plate alone.',
        errors: [
          { value: 'b', mistake: 'Multiplied by the thickness', why: 'A thicker layer spreads the same change of speed over more layers: divide by l.', misconceptionId: 'thickness-direct', key: true },
          { value: 'c', mistake: 'Left out the change of the thickness', why: 'The speed is 3 times as large, but the layer is 3 times as thick as well.', misconceptionId: 'thickness-ignored' },
          { value: 'd', mistake: 'Left out the change of the speed', why: 'The thicker layer alone would give F/3; the higher speed makes up for it.', misconceptionId: 'layer-speed-ignored' },
        ],
      }),
      { type: 'exam', md: 'Define η in words as “shearing stress divided by strain rate”, with its unit and dimensions: 2 marks. In numericals change millimetres and cm² to SI units on a line of their own. For the effect of temperature give both halves of the answer: liquids thinner when hot, gases thicker.' },
    ],
  },
  {
    conceptId: 'stokes-law',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.flow`, mode: 'fall' },
      {
        type: 'text',
        md: 'A body that moves through a fluid drags the layers next to it along, so the fluid holds it back. **Stokes’ law**: for a small ball of radius r with the velocity v in a fluid of viscosity η, the drag is $$F = 6\\pi\\eta rv,$$ opposite to the velocity. It holds for **slow, laminar** flow round the ball, in a fluid at rest that reaches far beyond the ball.\n\nA fluid also pushes the ball **up**, because its pressure is larger below the ball than above. This **upthrust** equals the weight of the fluid that the ball displaces, $\\tfrac{4}{3}\\pi r^3\\sigma g$, with σ the density of the fluid.',
      },
      {
        type: 'storyboard',
        id: 'sb-terminal',
        title: 'Terminal velocity of a falling ball',
        steps: [
          { md: '**The forces** on a ball of density ρ: weight $\\tfrac{4}{3}\\pi r^3\\rho g$ down; upthrust $\\tfrac{4}{3}\\pi r^3\\sigma g$ and drag $6\\pi\\eta rv$ up. At the start v = 0, so there is no drag and the ball speeds up.', changed: ['weight', 'upthrust', 'drag'], marks: 1 },
          { md: '**The drag grows with v**, so the acceleration gets smaller and smaller. When the forces balance, it is zero, and the ball keeps its velocity, the **terminal velocity**: $\\tfrac{4}{3}\\pi r^3(\\rho - \\sigma)g = 6\\pi\\eta rv_t$.', changed: ['v_t', 'a = 0'], marks: 1 },
          { md: '**Solve**: $v_t = \\dfrac{2r^2(\\rho - \\sigma)g}{9\\eta}$. It goes as **r²**, and as 1/η.', changed: ['v_t = 2r²(ρ − σ)g/(9η)'], marks: 1 },
        ],
      },
      {
        type: 'example',
        title: 'Worked examples',
        md: '**A glass ball in oil.** Diameter 3 mm, ρ = 2500 kg/m³; oil with σ = 900 kg/m³ and η = 0.49 Pa s. $r = 1.5\\times10^{-3}$ m, so $v_t = \\dfrac{2\\times(1.5\\times10^{-3})^2\\times1600\\times9.8}{9\\times0.49} = 1.6\\times10^{-2}$ m/s = 1.6 cm/s.\n\n**Measuring η.** Let the ball fall between two marks far below the surface. Its steady speed is distance/time, and $\\eta = \\dfrac{2r^2(\\rho - \\sigma)g}{9v_t}$.\n\n**Two balls** of the same metal in the same oil, one of twice the radius: the larger one falls $2^2 = 4$ times as fast.\n\n**Drops that join.** When n equal drops become one, the volume is kept: $R^3 = nr^3$. For 8 drops R = 2r. So compare the radii first, then use r².',
      },
      check(8, 'stokes-law', {
        prompt: 'A small ball that weighs 10 mN sinks in a thick liquid. The liquid that it displaces weighs 4 mN. How large is the drag on the ball at the moment when it moves with half of its terminal velocity?',
        options: [
          { id: 'a', text: '3 mN' },
          { id: 'b', text: '6 mN' },
          { id: 'c', text: '5 mN' },
          { id: 'd', text: '7 mN' },
        ],
        answer: 'a',
        conventions: ['Stokes’ law holds.'],
        hints: ['How large is the drag at the terminal velocity?', 'How does the drag depend on the velocity?'],
        working: [
          { title: 'At the terminal velocity', text: 'Weight = upthrust + drag, so the drag is 10 − 4 = 6 mN.' },
          { title: 'At half of it', text: 'The drag is proportional to v, so it is 3 mN. The net force is still 3 mN downwards: the ball speeds up.' },
        ],
        explanation: 'The drag starts at zero and grows until it reaches weight minus upthrust.',
        errors: [
          { value: 'b', mistake: 'Took the drag as the same at every speed', why: '6 mN is the drag at the terminal velocity. At half the speed 6πηrv is half as large.', misconceptionId: 'drag-constant', key: true },
          { value: 'c', mistake: 'Left out the upthrust', why: 'Half of the weight is 5 mN. But at the terminal velocity the drag balances only what the upthrust leaves.', misconceptionId: 'upthrust-ignored' },
          { value: 'd', mistake: 'Added the upthrust to the weight', why: 'Half of 14 mN is 7 mN. The upthrust acts upwards, so subtract it from the weight.', misconceptionId: 'upthrust-sign' },
        ],
      }),
      { type: 'exam', md: 'The derivation earns **3 marks**: the three forces, the balance at the terminal velocity, the formula. Draw the ball with weight down, upthrust and drag up. Halve a diameter before you square it, and do not leave out the density of the liquid. Say “the acceleration is zero”, not “the ball stops”.' },
    ],
  },
  {
    conceptId: 'critical-velocity',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.flow`, mode: 'reynolds' },
      {
        type: 'text',
        md: 'Open a tap a little: the water comes out as a clear, smooth thread. Open it further: at some speed the stream becomes rough and cloudy. The order of the layers has broken down.\n\nThe **critical velocity** of a liquid in a pipe is the largest average velocity at which its flow can stay streamline. Above it the flow becomes **turbulent**: eddies mix the layers, the velocity at a point jumps about, and much more energy turns into heat.\n\nTwo things compete. The **inertia** of the liquid makes every small disturbance grow. The **viscosity** damps it. Their ratio is the **Reynolds number** $$R_e = \\dfrac{\\rho vd}{\\eta},$$ with d the inner **diameter** of the pipe. It has no unit: $\\dfrac{(\\text{kg/m}^3)(\\text{m/s})(\\text{m})}{\\text{kg/(m s)}} = 1$.',
      },
      {
        type: 'table',
        caption: 'What the Reynolds number of a flow in a pipe tells you (rounded values)',
        head: ['Rₑ', 'Flow'],
        rows: [
          ['below about 1000', 'streamline (laminar); disturbances die out'],
          ['from about 1000 to 2000', 'unsteady: it may change from one kind to the other'],
          ['above about 2000', 'turbulent in most pipes'],
        ],
      },
      {
        type: 'example',
        title: 'Worked examples',
        md: '**Which kind of flow?** Water (ρ = 1000 kg/m³, η = 1.0 × 10⁻³ Pa s) moves at 5 cm/s in a pipe of diameter 3 cm: $R_e = \\dfrac{1000\\times0.05\\times0.03}{10^{-3}} = 1500$, in the unsteady range.\n\n**Critical velocity.** Put the critical value of Rₑ into the formula and solve: $v_c = \\dfrac{R_e\\,\\eta}{\\rho d}$. For water in a pipe of diameter 5 cm, with 2000 as the critical value: $v_c = \\dfrac{2000\\times10^{-3}}{1000\\times0.05} = 0.04$ m/s = 4 cm/s. In most water pipes the flow is therefore turbulent.\n\nThe critical value is found by experiment, and it depends on how smooth the pipe and its inlet are. The lab above takes 1000, up to which the flow is surely streamline, so its critical velocity for the same pipe is half as large. Many questions take 2000, and engineers often 2300. Use the value that a question gives.',
      },
      check(
        9,
        'critical-velocity',
        {
          prompt: 'A liquid flows with a Reynolds number of 1080 through a pipe. The pipe then narrows to 0.6 of its diameter. What is the Reynolds number in the narrow part?',
          options: [
            { id: 'a', text: '1800' },
            { id: 'b', text: '648' },
            { id: 'c', text: '1080' },
            { id: 'd', text: '3000' },
          ],
          answer: 'a',
          conventions: ['The pipe is full, and the flow is steady. In each part the inner diameter of that part is used.'],
          hints: ['The diameter is smaller. What happens to the speed?', 'Use the equation of continuity.'],
          working: [{ title: 'Two changes', text: 'The area is $0.6^2 = 0.36$ times as large, so v is $1/0.36$ times as large. In ρvd/η this gives $\\dfrac{0.6}{0.36} = \\dfrac{1}{0.6}$ times the Reynolds number: $\\dfrac{1080}{0.6} = 1800$.' }],
          explanation: 'A narrow place in a pipe is where turbulence starts first.',
          errors: [
            { value: 'b', mistake: 'Changed the diameter but kept the speed', why: 'The same volume must pass a smaller area in each second, so the liquid is faster there.', misconceptionId: 'reynolds-speed-forgotten', key: true },
            { value: 'c', mistake: 'Took the Reynolds number as a property of the liquid', why: 'It describes the flow: v and d both change here.', misconceptionId: 'reynolds-fixed' },
            { value: 'd', mistake: 'Changed the speed but kept the diameter', why: 'v is 1/0.36 times as large, but d is only 0.6 times as large.', misconceptionId: 'reynolds-diameter-forgotten' },
          ],
        },
        NO_ADVANCED,
      ),
      { type: 'exam', md: 'Define critical velocity in one sentence, give $v_c = \\dfrac{R_e\\,\\eta}{\\rho d}$ with the meaning of each letter, and say how it changes with η, ρ and d: **3 marks**. Say that Rₑ has no unit. If you quote limits, write “about”: different sources give slightly different values.' },
    ],
  },
  {
    conceptId: 'surface-tension',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.surface`, mode: 'drops' },
      {
        type: 'text',
        md: 'Small insects stand on water, and a wet brush pulls its hairs together. A liquid surface behaves like a stretched skin.\n\n**Surface energy.** A molecule inside a liquid is pulled by neighbours on all sides. One at the surface has neighbours on one side only, so it has a higher energy. To make more surface, molecules must be brought there, and this needs work. **Surface tension** S is the energy per unit area of new surface at constant temperature, in J/m².\n\n**Surface tension as a pull.** S is also the force per unit length that the surface exerts at right angles to a line in it, along the surface; in N/m. The two units are the same: 1 J/m² = 1 N m/m² = 1 N/m. Dimensions $[\\text{MT}^{-2}]$. S falls when the liquid gets hotter: for water it is about 0.0735 N/m at 15 °C, 0.0727 at 20 °C and 0.072 at 25 °C. That is why questions print slightly different values; use the one that is given. Soap makes the surface tension of water smaller.',
      },
      {
        type: 'why',
        md: '**Why are the two meanings one?** A soap film hangs in a frame with one movable wire of length l. The film has **two surfaces**, front and back, and both pull: $F = 2Sl$. Move the wire slowly out by d. The work is $Fd = 2Sld$, and the new surface is $2ld$, on both sides. So work/area = S: energy per area and force per length are the same quantity.\n\nWhile the wire moves, new molecules come to the surface from inside the film. The surface does not get “tighter”; it gets more of the same.\n\n**In the lab above** read two values, the work needed to make the surface and the pull round a cut, for a drop of soap solution and for a soap bubble of the same radius. The excess pressure belongs to the next lesson.\n\n**Count the surfaces**: a drop has one, an air bubble inside a liquid has one, a soap film and a soap bubble in air have two.\n\n**A liquid tries to have the least surface.** For a given volume the sphere has the smallest one.',
      },
      {
        type: 'example',
        title: 'Worked examples',
        md: '**Force on a wire.** A film of soap solution (S = 0.03 N/m) pulls on a wire 8 cm long: $F = 2\\times0.03\\times0.08 = 4.8\\times10^{-3}$ N. To move the wire out by 5 cm takes $4.8\\times10^{-3}\\times0.05 = 2.4\\times10^{-4}$ J.\n\n**Blowing a bubble** of radius 2 cm with S = 0.025 N/m: the new surface is $2\\times4\\pi r^2 = 8\\times3.14\\times(0.02)^2 = 1.005\\times10^{-2}\\ \\text{m}^2$, so $W = 2.51\\times10^{-4}$ J.\n\n**Entrance: one drop into many.** A drop of water (S = 0.072 N/m) of radius R = 2 mm becomes 64 equal droplets. The volume is kept, so $r = R/4$. The new area is $64\\times4\\pi(R/4)^2 = 4\\times4\\pi R^2$, and the increase is $3\\times4\\pi R^2 = 1.507\\times10^{-4}\\ \\text{m}^2$. $W = 0.072\\times1.507\\times10^{-4} = 1.09\\times10^{-5}$ J. When droplets join, energy is set free.',
      },
      check(10, 'surface-tension', {
        prompt: 'A loop of thin thread lies loosely, in an irregular shape, on a flat soap film in a wire ring. The film inside the loop is broken with a dry needle; the film outside stays. What does the loop do?',
        options: [
          { id: 'a', text: 'It is pulled out into a circle.' },
          { id: 'b', text: 'It keeps its irregular shape.' },
          { id: 'c', text: 'It is pressed together into a small knot.' },
          { id: 'd', text: 'It is pulled into a long, narrow shape along one diameter of the ring.' },
        ],
        answer: 'a',
        conventions: ['Ignore the weight of the thread.'],
        hints: ['On which side of the thread is there still a film?', 'In which direction does it pull at each point?'],
        working: [{ title: 'Pull of the film', text: 'The film outside pulls every piece of the thread outward, at right angles to the thread, with the same force per unit length. The film shrinks as far as it can, so the hole becomes as large as it can: a circle.' }],
        explanation: 'Before the break, the film inside pulled just as strongly the other way.',
        errors: [
          { value: 'b', mistake: 'Thought that a film exerts no pull on a thread at its edge', why: 'Before the break the pulls from both sides cancelled. Now only the outer film pulls.', misconceptionId: 'loop-keeps-shape', key: true },
          { value: 'c', mistake: 'Let the film push', why: 'A surface pulls towards itself; it never pushes. The film that is left lies outside the loop.', misconceptionId: 'film-pushes' },
          { value: 'd', mistake: 'Let the film pull more strongly in one direction', why: 'Surface tension does not grow with the stretch as rubber does: the pull per unit length is the same all round.', misconceptionId: 'film-like-rubber' },
        ],
      }),
      { type: 'exam', md: 'Give the definition you need: force per unit length, or energy per unit area, with N/m or J/m² (2 marks). Marks are lost most often on the **factor 2** for films and soap bubbles. For work, use the **change** of the area, and change cm² to m².' },
    ],
  },
  {
    conceptId: 'drops-bubbles',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.surface`, mode: 'drops' },
      {
        type: 'text',
        md: 'A curved surface that pulls like a skin squeezes what is inside it. So the pressure is always **larger on the inner, hollow side** of a curved liquid surface. The difference is called the **excess pressure**. For one spherical surface of radius r it is $\\dfrac{2S}{r}$.\n\n- **Drop** in air: one surface, $P_i - P_o = \\dfrac{2S}{r}$.\n- **Air bubble in a liquid**: one surface, $\\dfrac{2S}{r}$ above the pressure of the liquid round it.\n- **Soap bubble** in air: two surfaces, inside and outside the film, $\\dfrac{4S}{r}$.\n\nr is in the denominator: the **smaller** the bubble, the **larger** its excess pressure.',
      },
      {
        type: 'storyboard',
        id: 'sb-excess',
        title: 'Excess pressure inside a drop',
        steps: [
          { md: '**Let the drop grow a little**, in thought, from the radius r to r + Δr. The pressure inside is $P_i$, outside $P_o$. The new surface needs energy: $\\Delta A = 4\\pi(r + \\Delta r)^2 - 4\\pi r^2\\approx8\\pi r\\,\\Delta r$, so the extra surface energy is $8\\pi r\\,\\Delta r\\,S$.', changed: ['Δr', '8πrΔr·S'], marks: 1 },
          { md: '**The pressures do this work.** The net force outward is $(P_i - P_o)\\times4\\pi r^2$, and the surface moves by Δr: $W = (P_i - P_o)\\,4\\pi r^2\\,\\Delta r$.', changed: ['(P_i − P_o)4πr²Δr'], marks: 1 },
          { md: '**Equal in equilibrium**: $(P_i - P_o)\\,4\\pi r^2\\,\\Delta r = 8\\pi r\\,\\Delta r\\,S$, so $P_i - P_o = \\dfrac{2S}{r}$. A soap bubble gains surface on two sides, so there the result is $\\dfrac{4S}{r}$.', changed: ['P_i − P_o = 2S/r'], marks: 1 },
        ],
      },
      {
        type: 'example',
        title: 'Worked examples',
        md: '**A water drop** of diameter 1 mm (S = 0.072 N/m): $r = 0.5\\times10^{-3}$ m, so the excess is $\\dfrac{2\\times0.072}{0.5\\times10^{-3}} = 288$ Pa.\n\n**A soap bubble** of radius 2 cm (S = 0.03 N/m): $\\dfrac{4\\times0.03}{0.02} = 6$ Pa.\n\n**An air bubble** of radius 0.5 mm, 20 cm deep in water. Go down through the water: + ρgh = 1960 Pa. Go into the bubble: + 288 Pa. Its pressure is 2248 Pa above the atmosphere.\n\n**Entrance: soap bubbles that join in a vacuum.** Outside the pressure is zero, so inside a bubble it is $P = 4S/r$. If the temperature stays the same, the values of PV of the two amounts of gas add up. Put $P = 4S/r$ and $V = \\tfrac{4}{3}\\pi r^3$: each PV is proportional to **r²**.',
      },
      check(11, 'drops-bubbles', {
        prompt: 'A soap bubble in air and a drop of water in air have the same excess pressure. The surface tension of the soap solution is one third of that of water. How large is the radius of the bubble, compared with that of the drop?',
        options: [
          { id: 'a', text: '2/3 of it' },
          { id: 'b', text: '1/3 of it' },
          { id: 'c', text: '1/6 of it' },
          { id: 'd', text: '3/2 of it' },
        ],
        answer: 'a',
        conventions: [],
        hints: ['Write the excess pressure of each, with the right number of surfaces.'],
        working: [{ title: 'Equal pressures', text: '$\\dfrac{4(S/3)}{R} = \\dfrac{2S}{r}$, so $\\dfrac{R}{r} = \\dfrac{4}{3\\times2} = \\dfrac{2}{3}$.' }],
        explanation: 'The weaker surface needs a stronger curve, but the second surface makes up for part of it.',
        errors: [
          { value: 'b', mistake: 'Gave both the same number of surfaces', why: 'The soap bubble has two surfaces (4S/r), the drop one (2S/r).', misconceptionId: 'surfaces-miscounted', key: true },
          { value: 'c', mistake: 'Swapped the two formulas', why: 'It is the bubble that has 4S/r, because its film has an inner and an outer surface.', misconceptionId: 'surfaces-miscounted' },
          { value: 'd', mistake: 'Turned the ratio upside down', why: '3/2 is the radius of the drop divided by that of the bubble.', misconceptionId: 'ratio-inverted' },
        ],
      }),
      { type: 'exam', md: 'The derivation for a drop earns **3 marks**: the extra surface energy, the work of the excess pressure, the result. For a soap bubble repeat it with twice the surface. First write “drop: one surface” or “soap bubble: two surfaces”. For a bubble in a liquid say whether you compare with the liquid next to it or with the atmosphere.' },
    ],
  },
  {
    conceptId: 'capillary-rise',
    blocks: [
      { type: 'lab', labId: `${CH}.lab.surface`, mode: 'capillary' },
      {
        type: 'text',
        md: 'Near a solid the surface of a liquid is curved. The **angle of contact** θ is the angle, measured **inside the liquid**, between the solid and the tangent to the liquid surface at the line where they meet.\n\n- **θ acute**: the molecules of the liquid are pulled more strongly by the solid than by each other. The liquid **wets** the solid and spreads. Water on clean glass: nearly 0°.\n- **θ obtuse**: they are pulled more strongly by each other. The liquid does not wet the solid and rolls up into drops. Mercury on glass: about 140°. Water on wax: also obtuse.\n\nWetting agents make θ small, waterproofing makes it large. In a narrow tube the surface, or meniscus, is hollow (concave) for an acute angle and bulges up (convex) for an obtuse one.',
      },
      {
        type: 'storyboard',
        id: 'sb-capillary',
        title: 'How high does the liquid rise?',
        steps: [
          { md: '**A hollow surface.** In a tube of radius a the surface is nearly part of a sphere of radius $r = \\dfrac{a}{\\cos\\theta}$. The air is on its hollow side, so the pressure just below the surface is **smaller** than P₀ by $\\dfrac{2S}{r} = \\dfrac{2S\\cos\\theta}{a}$.', changed: ['a', 'θ', '2S cos θ/a'], marks: 1 },
          { md: '**The liquid climbs** until the pressures match. At the level of the liquid outside, the pressure in the tube must be P₀ again: $P_0 - \\dfrac{2S\\cos\\theta}{a} + \\rho gh = P_0$.', changed: ['h', 'ρgh'], marks: 1 },
          { md: '**Solve**: $h = \\dfrac{2S\\cos\\theta}{\\rho ga}$. Narrow tube, high rise. For an obtuse angle cos θ is negative: the level in the tube is **lower** than outside, as for mercury.', changed: ['h = 2S cos θ/(ρga)'], marks: 1 },
        ],
      },
      {
        type: 'example',
        title: 'Worked examples',
        md: '**Water in a fine tube.** Radius 0.3 mm, S = 0.0735 N/m, θ = 0°: $h = \\dfrac{2\\times0.0735}{1000\\times9.8\\times0.3\\times10^{-3}} = 0.05$ m = 5 cm.\n\n**The rise and the curve.** With r the radius of the liquid surface, $h = \\dfrac{2S}{\\rho gr}$, so **hr is constant** for one liquid. h is the **vertical** height above the outer level, even when the tube is tilted. A shorter column goes with a flatter surface.\n\n**Entrance: a U-tube with unequal arms.** The radii are 0.5 mm and 1.5 mm. For water $\\dfrac{2S}{\\rho g} = 1.5\\times10^{-5}\\ \\text{m}^2$. Alone, the arms would lift the water by 3 cm and 1 cm; the difference of the levels is **2 cm**.',
      },
      check(12, 'capillary-rise', {
        prompt: 'Water rises by h in a long capillary tube on the Earth. The same experiment is done at the same temperature in a station on the Moon, where g is one sixth of its value on the Earth. How high does the water rise there?',
        options: [
          { id: 'a', text: '6h' },
          { id: 'b', text: 'h' },
          { id: 'c', text: 'h/6' },
          { id: 'd', text: '36h' },
        ],
        answer: 'a',
        conventions: ['The tube is long enough, and the air in the station has the same pressure as on the Earth.'],
        hints: ['Which quantity in the formula for h changes?'],
        working: [{ title: 'Ratio', text: '$h\\propto\\dfrac{1}{g}$, so with $g/6$ the rise is $6h$.' }],
        explanation: 'The surface pulls as strongly as before, but each centimetre of water weighs less.',
        errors: [
          { value: 'b', mistake: 'Thought that gravity plays no part', why: 'The surface pulls the water up, and its weight ρgh decides how far.', misconceptionId: 'gravity-ignored', key: true },
          { value: 'c', mistake: 'Made the rise smaller where gravity is weaker', why: 'Weak gravity makes the column lighter, so it can be taller.', misconceptionId: 'gravity-inverted' },
          { value: 'd', mistake: 'Used the square of the ratio', why: 'g stands in the formula once, in ρgh.', misconceptionId: 'gravity-squared' },
        ],
      }),
      { type: 'exam', md: 'The derivation of h earns **3 marks**: the pressure below the curved surface, the balance at the outer level, the result. Define the angle of contact with “inside the liquid”. Check whether the radius or the diameter of the tube is given, and quote cos θ even when it is 1.' },
    ],
  },
];
