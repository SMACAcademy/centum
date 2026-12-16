import type { Question } from '@centum/content-schema';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { QuestionView } from './QuestionView';

afterEach(cleanup);

const sample: Question = {
  id: 'hw:test:meta',
  templateId: null,
  chapterId: 'phy12-99',
  conceptId: 'c1',
  kind: 'long',
  difficulty: 'medium',
  learningStage: 'board',
  exams: ['cbse12', 'jee-main'],
  marks: 2,
  prompt: 'State the rule.',
  conventions: [],
  hints: [],
  working: [],
  explanation: '',
  model: [{ text: 'The rule.', marks: 2 }],
};

describe('QuestionView meta line (Phase A W4 Task 4, done by W3)', () => {
  it('shows exams, marks and difficulty as one line of text', () => {
    render(<QuestionView question={sample} />);
    expect(screen.getByTestId('question-meta').textContent).toBe('Board · JEE Main · 2 marks · Medium');
  });

  it('names each exam once, and a single mark in the singular', () => {
    render(<QuestionView question={{ ...sample, exams: ['cbse11', 'cbse12', 'jee-adv', 'neet', 'cuet'], marks: 1, difficulty: 'easy' }} />);
    expect(screen.getByTestId('question-meta').textContent).toBe('Board · JEE Adv · NEET · CUET · 1 mark · Easy');
  });

  it('leaves the meta line out in the exam room, whose marks are the paper\'s (Phase B W4)', () => {
    render(<QuestionView question={sample} meta={false} />);
    expect(screen.queryByTestId('question-meta')).toBeNull();
    expect(screen.getByText('State the rule.')).toBeTruthy();
  });

  it('has no chips in the prompt header', () => {
    render(<QuestionView question={sample} />);
    expect(screen.getByTestId('question').querySelectorAll('.chip')).toHaveLength(0);
  });
});

describe('QuestionView case study (Phase B W2 Task 3)', () => {
  const study = {
    id: 'cs-train',
    title: 'A train between two stations',
    text: 'A train runs the first 3000 m at a steady 20 m/s.',
    figure: { type: 'circuit' as const, scene: 'series', params: {}, labels: { R1: '2 Ω' }, ariaSummary: 'Three resistors in series across a cell.' },
  };

  it('shows the case in a box above the prompt, titled "Case study: <title>", with its figure', () => {
    render(<QuestionView question={{ ...sample, case: study }} />);
    const box = screen.getByRole('group', { name: 'Case study: A train between two stations' });
    expect(box.textContent).toContain('A train runs the first 3000 m at a steady 20 m/s.');
    expect(screen.getByRole('img', { name: 'Three resistors in series across a cell.' }).closest('[role="group"]')).toBe(box);
    const prompt = screen.getByText('State the rule.');
    expect(box.compareDocumentPosition(prompt) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('shows no case box for a question without one', () => {
    render(<QuestionView question={sample} />);
    expect(screen.queryByRole('group', { name: /case study/i })).toBeNull();
  });
});
