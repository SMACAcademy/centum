import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { LabScreen } from './LabScreen';
import { stubCanvas } from './testing';

let params = new URLSearchParams();
vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: vi.fn(), push: vi.fn() }), usePathname: () => '/lab/', useSearchParams: () => params }));

beforeAll(stubCanvas);
afterEach(cleanup);

describe('LabScreen (/lab/?chapter=&lab=&mode=)', () => {
  it('shows the lab in Play at the chosen mode, with a way back to the chapter and its levels', async () => {
    params = new URLSearchParams({ chapter: 'phy12-03', lab: 'phy12-03.lab.cell', mode: 'two-cells' });
    render(<LabScreen />);
    expect(await screen.findByRole('heading', { level: 1, name: 'Current Electricity' })).toBeTruthy();
    expect(await screen.findByRole('tab', { name: 'Play', selected: true })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'A real cell and its load' })).toBeTruthy();
    expect(within(screen.getByRole('group', { name: 'What to show' })).getByRole('button', { name: /two cells/i }).getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByRole('link', { name: /back to current electricity/i }).getAttribute('href')).toMatch(/\/learn\/chapter\/?\?id=phy12-03$/);
    const levels = screen.getByRole('navigation', { name: /levels in this chapter/i });
    expect(within(levels).getAllByRole('link')[0]!.getAttribute('href')).toMatch(/\/play\/?\?level=phy12-03\.L01$/);
    // The chapter's other labs are a tap away.
    expect(screen.getByRole('link', { name: 'Balancing a Wheatstone bridge' }).getAttribute('href')).toMatch(/\/lab\/?\?chapter=phy12-03&lab=phy12-03\.lab\.bridge/);
  });

  it('a lab that does not exist says so and links to Learn', async () => {
    params = new URLSearchParams({ chapter: 'phy12-03', lab: 'phy12-03.lab.nope' });
    render(<LabScreen />);
    expect(await screen.findByRole('heading', { name: /simulation not found/i })).toBeTruthy();
    expect(screen.getByRole('link', { name: /go to learn/i }).getAttribute('href')).toMatch(/\/learn\/?$/);
  });
});
