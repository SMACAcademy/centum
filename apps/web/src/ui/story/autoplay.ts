// Ported from AlgoVerse apps/web/src/features/systems/autoplay.ts@0ba95e1. Centum: a storyboard step is one piece of
// rich text, and maths counts by its words.

const words = (text: string) => text.split(/\s+/).filter(Boolean).length;

/**
 * How long autoplay stays on a step, ms. At 1× that is time to read its words (about 250 words a minute) plus a moment
 * to look at the working, between 7 and 32 seconds; 2× and 3× divide it, 0.5× doubles it.
 */
export function autoplayDelay(md: string, speed: number): number {
  const base = Math.min(Math.max(4000 + words(md) * 240, 7000), 32000);
  return Math.round(base / speed);
}

const HALF = '½';

/** Marks the way a marking scheme writes them: "½ mark", "1 mark", "1½ marks", "2 marks". */
export function marksLabel(marks: number): string {
  const whole = Math.floor(marks);
  const half = marks - whole >= 0.5;
  const text = whole === 0 ? (half ? HALF : '0') : `${whole}${half ? HALF : ''}`;
  return `${text} ${marks <= 1 ? 'mark' : 'marks'}`;
}
