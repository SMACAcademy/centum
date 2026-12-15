import type { SubjectId } from '@centum/progress-store';

/**
 * The landing world's inhabitants, as plain data so they can be checked without WebGL. Each subject gets its own
 * stretch of space, in the order of the subject table (Physics, Maths, Chemistry, Biology): the camera flies through
 * them as the page scrolls. Physics objects echo its live labs and name the chapter they come from; the other
 * subjects are coming, so theirs name none. Ported from Lumen's apps/web/components/landing/objects.ts (MIT, SMAC
 * Academy), with Centum's subjects.
 */
export type WorldObjectKind =
  | 'fieldlines'
  | 'circuit'
  | 'lens'
  | 'atom'
  | 'nucleus'
  | 'diode'
  | 'helix'
  | 'conic'
  | 'vectors'
  | 'riemann'
  | 'water'
  | 'benzene'
  | 'lattice'
  | 'methane'
  | 'dna'
  | 'cell'
  | 'chromosome'
  | 'neuron';

export interface WorldObject {
  kind: WorldObjectKind;
  subject: SubjectId;
  /** The live chapter it comes from (an id in content/src/registry.ts); none for subjects still to come. */
  chapter?: string;
  /** What it shows, as a learner would name it. */
  title: string;
  /** One line on what the object shows. */
  caption: string;
  /** Where it sits: x to the side (scaled down on narrow screens), y up, z into the scene. */
  position: readonly [number, number, number];
  /** Overall size, so objects read at a similar weight. */
  scale: number;
}

/** How far apart objects sit along the flight path, and where each subject's stretch starts. */
export const SPACING = 9;
export const ZONE_START: Record<SubjectId, number> = { physics: -2, maths: -60, chemistry: -100, biology: -140 };

const lane = (subject: SubjectId, i: number, side: 1 | -1, y: number): readonly [number, number, number] => [
  side * (3.4 + (i % 2) * 0.9),
  y,
  ZONE_START[subject] - i * SPACING,
];

export const WORLD_OBJECTS: readonly WorldObject[] = [
  // Physics: live. Each object is a lab or a figure of a Class 12 chapter.
  { kind: 'fieldlines', subject: 'physics', chapter: 'phy12-01', title: 'Electric field lines', caption: 'From the positive charge to the negative', position: lane('physics', 0, -1, 0.3), scale: 1 },
  { kind: 'circuit', subject: 'physics', chapter: 'phy12-03', title: 'A simple circuit', caption: 'A cell, a resistor and a steady current', position: lane('physics', 1, 1, -0.2), scale: 1 },
  { kind: 'lens', subject: 'physics', chapter: 'phy12-09', title: 'A convex lens', caption: 'Parallel rays meet at the focus', position: lane('physics', 2, -1, 0.2), scale: 1 },
  { kind: 'atom', subject: 'physics', chapter: 'phy12-12', title: 'The Bohr atom', caption: 'Electrons in allowed orbits', position: lane('physics', 3, 1, 0.3), scale: 1 },
  { kind: 'nucleus', subject: 'physics', chapter: 'phy12-13', title: 'The nucleus', caption: 'Protons and neutrons, held tight', position: lane('physics', 4, -1, -0.1), scale: 1 },
  { kind: 'diode', subject: 'physics', chapter: 'phy12-14', title: 'A p-n junction', caption: 'A diode lets current one way only', position: lane('physics', 5, 1, 0), scale: 1 },

  // Maths: coming.
  { kind: 'helix', subject: 'maths', title: 'Sine and cosine', caption: 'A turning circle, unrolled into a wave', position: lane('maths', 0, 1, 0.4), scale: 1 },
  { kind: 'conic', subject: 'maths', title: 'Conic sections', caption: 'Slice a cone: an ellipse appears', position: lane('maths', 1, -1, -0.3), scale: 1 },
  { kind: 'vectors', subject: 'maths', title: 'Vectors in 3D', caption: 'Three arrows, one resultant', position: lane('maths', 2, 1, 0.2), scale: 1 },
  { kind: 'riemann', subject: 'maths', title: 'Integration', caption: 'The area under a curve, slice by slice', position: lane('maths', 3, -1, 0), scale: 1 },

  // Chemistry: coming.
  { kind: 'water', subject: 'chemistry', title: 'Chemical bonding', caption: 'H₂O, bent at 104.5°', position: lane('chemistry', 0, -1, 0.2), scale: 1 },
  { kind: 'benzene', subject: 'chemistry', title: 'Aromatic compounds', caption: 'Benzene’s ring of six', position: lane('chemistry', 1, 1, -0.2), scale: 1 },
  { kind: 'lattice', subject: 'chemistry', title: 'Ionic solids', caption: 'Na⁺ and Cl⁻, stacked in a cube', position: lane('chemistry', 2, -1, 0.1), scale: 1 },
  { kind: 'methane', subject: 'chemistry', title: 'Molecular shape', caption: 'CH₄: a tetrahedron, 109.5°', position: lane('chemistry', 3, 1, -0.3), scale: 1 },

  // Biology: coming last.
  { kind: 'dna', subject: 'biology', title: 'The double helix', caption: 'DNA: two strands, paired base by base', position: lane('biology', 0, 1, 0.2), scale: 1 },
  { kind: 'cell', subject: 'biology', title: 'The cell', caption: 'A membrane, a nucleus, mitochondria', position: lane('biology', 1, -1, -0.1), scale: 1 },
  { kind: 'chromosome', subject: 'biology', title: 'A chromosome', caption: 'Two sister chromatids, one centromere', position: lane('biology', 2, 1, 0.2), scale: 1 },
  { kind: 'neuron', subject: 'biology', title: 'A neuron', caption: 'A signal runs down the axon', position: lane('biology', 3, -1, 0), scale: 1 },
];

/** Where the camera should hover to look at a subject's stretch of space. */
export function zoneCameraZ(subject: SubjectId): number {
  return ZONE_START[subject] + 7;
}

/** The camera's start and end, before and after every object. */
export const CAMERA_START_Z = 12;
/** The deepest object: the sections after the zones put the camera past it, so no label floats over their text. */
export const LAST_OBJECT_Z = ZONE_START.biology - 3 * SPACING;
export const CAMERA_END_Z = LAST_OBJECT_Z - 24;

/**
 * Where the camera is while each section of the page is centred on screen, top to bottom: the hero, one stop per
 * subject, then the sections after the zones. The page writes each as its section's `data-world-z`.
 */
export const SECTION_STOPS = [
  { id: 'hero', z: CAMERA_START_Z },
  { id: 'physics', z: zoneCameraZ('physics') },
  { id: 'maths', z: zoneCameraZ('maths') },
  { id: 'chemistry', z: zoneCameraZ('chemistry') },
  { id: 'biology', z: zoneCameraZ('biology') },
  { id: 'how', z: CAMERA_END_Z + 12 },
  { id: 'exams', z: CAMERA_END_Z + 8 },
  { id: 'private', z: CAMERA_END_Z + 4 },
  { id: 'begin', z: CAMERA_END_Z },
] as const;

export type SectionId = (typeof SECTION_STOPS)[number]['id'];

/** The camera depth for a section of the page. */
export function stopFor(id: SectionId): number {
  return SECTION_STOPS.find((s) => s.id === id)!.z;
}

/**
 * Turns the page's scroll position into a camera depth. Sections mark the depth they want with `stops`: the scroll
 * offset where they sit and the z the camera should be at there. Between stops the camera eases in and out.
 */
export function cameraZAt(scroll: number, stops: readonly { at: number; z: number }[]): number {
  if (stops.length === 0) return CAMERA_START_Z;
  const sorted = [...stops].sort((a, b) => a.at - b.at);
  if (scroll <= sorted[0]!.at) return sorted[0]!.z;
  for (let i = 1; i < sorted.length; i++) {
    const a = sorted[i - 1]!;
    const b = sorted[i]!;
    if (scroll <= b.at) {
      const t = b.at === a.at ? 1 : (scroll - a.at) / (b.at - a.at);
      // Ease in and out, so the camera settles at each subject instead of drifting past.
      const eased = t * t * (3 - 2 * t);
      return a.z + (b.z - a.z) * eased;
    }
  }
  return sorted[sorted.length - 1]!.z;
}

/** On a narrow screen objects move in towards the centre so they stay in view. */
export function lateralScale(aspect: number): number {
  return Math.max(0.42, Math.min(1, aspect / 1.4));
}
