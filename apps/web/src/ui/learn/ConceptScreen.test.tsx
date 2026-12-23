import { CHAPTERS } from '@centum/content';
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { stubCanvas } from '@/ui/lab/testing';
import { spreadOptions } from '@/ui/play/checkOptions';
import { ConceptScreen } from './ConceptScreen';

let params = new URLSearchParams();
vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: vi.fn(), push: vi.fn() }), usePathname: () => '/learn/concept/', useSearchParams: () => params }));

beforeAll(stubCanvas);
afterEach(cleanup);

describe('ConceptScreen (/learn/concept/?chapter=&concept=)', () => {
  it('shows the whole concept on one page, led by its lab, with the way back and to the next concept', async () => {
    params = new URLSearchParams({ chapter: 'phy12-11', concept: 'photocurrent' });
    render(<ConceptScreen />);
    expect(await screen.findByRole('heading', { level: 1, name: /experimental study: intensity, collector potential/i })).toBeTruthy();
    // The lab leads, live in Play at the lesson's mode.
    const lab = screen.getByRole('complementary', { name: /simulation/i });
    expect(await within(lab).findByRole('tab', { name: 'Play', selected: true })).toBeTruthy();
    // Every block of the lesson is on the page at once, not one screen each.
    const lesson = document.querySelector<HTMLElement>('.concept-body')!;
    expect(within(lesson).getByText('Why it works')).toBeTruthy();
    expect(within(lesson).getByText('In the exam')).toBeTruthy();
    expect(screen.getByRole('link', { name: /back to dual nature/i }).getAttribute('href')).toMatch(/\/learn\/chapter\/?\?id=phy12-11$/);
    expect(screen.getByRole('link', { name: /next: frequency and the stopping potential/i }).getAttribute('href')).toMatch(/\/learn\/concept\/?\?chapter=phy12-11&concept=frequency-effect$/);
    expect(screen.getByRole('link', { name: /previous: /i }).getAttribute('href')).toMatch(/concept=photoelectric-observations$/);
  });

  it('ends in a check, taking a hand-written question of the concept when the lesson has none', async () => {
    // XII-3's drift lesson has no check of its own.
    params = new URLSearchParams({ chapter: 'phy12-03', concept: 'drift' });
    render(<ConceptScreen />);
    const check = (await screen.findByText('Quick check')).closest('section')!;
    expect(check.getAttribute('aria-label')).toBe('Check yourself');
    expect(within(check).getByRole('button', { name: /^check$/i })).toBeTruthy();
  });

  it('shows the check with its options spread, not in the order they were written (every one had its answer at A)', async () => {
    params = new URLSearchParams({ chapter: 'phy11-05', concept: 'kinetic-energy' });
    render(<ConceptScreen />);
    const check = (await screen.findByText('Quick check')).closest<HTMLElement>('.check-block')!;
    const { pack } = await CHAPTERS.find((c) => c.id === 'phy11-05')!.load();
    const written = pack.lessons.find((l) => l.conceptId === 'kinetic-energy')!.blocks.flatMap((b) => (b.type === 'check' && b.question.kind === 'mcq' ? [b.question] : []))[0]!;
    const plain = (t: string) => t.replace(/\$[^$]*\$/g, '').replace(/\s+/g, ' ').trim();
    const shown = within(check).getAllByRole('radio').map((r) => plain(r.textContent ?? ''));
    const want = spreadOptions(written).options.map((o) => plain(o.text));
    expect(want).not.toEqual(written.options.map((o) => plain(o.text)));
    want.forEach((text, i) => expect(shown[i]).toContain(text));
  });

  it('a concept that does not exist says so and links to Learn', async () => {
    params = new URLSearchParams({ chapter: 'phy12-11', concept: 'nope' });
    render(<ConceptScreen />);
    expect(await screen.findByRole('heading', { name: /concept not found/i })).toBeTruthy();
    expect(screen.getByRole('link', { name: /go to learn/i }).getAttribute('href')).toMatch(/\/learn\/?$/);
  });
});
