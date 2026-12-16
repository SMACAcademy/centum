import { Card } from '@/ui/primitives/Card';

const AREAS = {
  learn: {
    title: 'Learn',
    body: 'Chapter ladders, lessons, labs and flashcards. Current Electricity comes first, then the rest of Class 12 Physics.',
  },
  practice: {
    title: 'Practice',
    body: 'Smart practice, endless Marathon, daily mission and challenge, and your Mistakes notebook. They arrive with the first chapter.',
  },
} as const;

/** An honest placeholder: says what will be here, links nowhere (master prompt §2.9). */
export function ComingSoon({ area }: { area: keyof typeof AREAS }) {
  const { title, body } = AREAS[area];
  return (
    <div className="page-stack">
      <h1>{title}</h1>
      <Card>
        <p className="label">Coming soon</p>
        <p>{body}</p>
      </Card>
    </div>
  );
}
