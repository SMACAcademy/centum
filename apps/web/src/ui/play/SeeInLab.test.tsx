import type { ChapterPack, LabSpec } from '@centum/content-schema';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SeeInLab } from './SeeInLab';

vi.mock('@/ui/lab/LazyLab', () => ({
  LazyLab: ({ spec, initialMode }: { spec: LabSpec; initialMode?: string }) => <div data-testid="live-lab">{`${spec.id} ${initialMode ?? 'default'}`}</div>,
}));

const spec = { id: 'ch.lab.cell', title: 'A real cell and its load', simulation: { model: 'dccircuit' }, variables: [], quantities: [], modes: [{ id: 'one', label: 'One cell' }, { id: 'two', label: 'Two cells' }] } as unknown as LabSpec;
const pack = {
  chapter: { id: 'ch' },
  labs: [spec],
  lessons: [
    { conceptId: 'emf', blocks: [{ type: 'lab', labId: 'ch.lab.cell', mode: 'two' }] },
    { conceptId: 'plain', blocks: [] },
  ],
} as unknown as ChapterPack;

afterEach(cleanup);

describe('SeeInLab', () => {
  it("opens the concept's lab at its mode, live, only when asked", () => {
    render(<SeeInLab pack={pack} conceptId="emf" />);
    const open = screen.getByRole('button', { name: /see it in the lab/i });
    expect(open.getAttribute('aria-expanded')).toBe('false');
    expect(screen.queryByTestId('live-lab')).toBeNull();
    fireEvent.click(open);
    expect(open.getAttribute('aria-expanded')).toBe('true');
    expect(screen.getByTestId('live-lab').textContent).toBe('ch.lab.cell two');
    expect(screen.getByRole('link', { name: /full screen/i }).getAttribute('href')).toMatch(/^\/lab\/?\?chapter=ch&lab=ch\.lab\.cell&mode=two$/);
  });

  it('names the mode it opens', () => {
    render(<SeeInLab pack={pack} conceptId="emf" />);
    expect(screen.getByRole('button', { name: /see it in the lab/i }).textContent).toContain('Two cells');
  });

  it('shows nothing for a concept with no lab', () => {
    const { container } = render(<SeeInLab pack={pack} conceptId="plain" />);
    expect(container.innerHTML).toBe('');
  });
});
