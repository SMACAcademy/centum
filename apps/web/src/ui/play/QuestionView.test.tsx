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

  it('has no chips in the prompt header', () => {
    render(<QuestionView question={sample} />);
    expect(screen.getByTestId('question').querySelectorAll('.chip')).toHaveLength(0);
  });
});
