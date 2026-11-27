/**
 * The one list of subjects (ADR 0006). Types, schema enums, the chapter-id pattern, chapter prefixes and the
 * app's subject lists all read from here, so a new subject (Computer Science `csc`, Informatics Practices `ipr`)
 * is one row plus its content and a checked hue token. A code is permanent once a chapter uses it.
 */
export type SubjectStatus = 'open' | 'next' | 'later';

export interface SubjectInfo {
  id: string;
  /** Three-letter chapter-id prefix: `phy12-03`. */
  code: string;
  name: string;
  /** CSS token name of the subject hue (`--phy`); tokens.test.ts checks its contrast. */
  hue: string;
  status: SubjectStatus;
}

export const SUBJECTS = [
  { id: 'physics', code: 'phy', name: 'Physics', hue: 'phy', status: 'open' },
  { id: 'maths', code: 'mat', name: 'Maths', hue: 'math', status: 'next' },
  { id: 'chemistry', code: 'che', name: 'Chemistry', hue: 'chem', status: 'next' },
  { id: 'biology', code: 'bio', name: 'Biology', hue: 'bio', status: 'later' },
] as const satisfies readonly SubjectInfo[];

export type Subject = (typeof SUBJECTS)[number];
export type SubjectId = Subject['id'];
export type SubjectHue = Subject['hue'];

export const SUBJECT_IDS = SUBJECTS.map((s) => s.id) as [SubjectId, ...SubjectId[]];

export function subjectById(id: SubjectId): Subject {
  return SUBJECTS.find((s) => s.id === id)!;
}

export function subjectByCode(code: string): Subject | undefined {
  return SUBJECTS.find((s) => s.code === code);
}

/** `<code><11|12>-<nn>` for every subject in the table. */
export function chapterIdPattern(): RegExp {
  return new RegExp(`^(${SUBJECTS.map((s) => s.code).join('|')})(11|12)-[0-9]{2}$`);
}
