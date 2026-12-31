import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { lessons } from '../data/lessons';
import { Quiz } from './Quiz';

describe('lesson knowledge check', () => {
  it('does not reveal the answer before submission and explains the result afterward', async () => {
    const user = userEvent.setup();
    const onAnswered = vi.fn();
    const question = lessons[1].quiz[0];
    render(<Quiz questions={[question]} answeredQuestionIds={[]} onAnswered={onAnswered} />);

    expect(screen.queryByText(question.explanation)).not.toBeInTheDocument();
    await user.click(screen.getByRole('radio', { name: question.options[0] }));
    await user.click(screen.getByRole('button', { name: '提交答案' }));

    expect(screen.getByText('答案不正确')).toBeInTheDocument();
    expect(screen.getByText(question.explanation)).toBeInTheDocument();
    expect(onAnswered).toHaveBeenCalledWith(question.id);
  });

  it('shows restored feedback for an answered question', () => {
    const question = lessons[0].quiz[0];
    render(<Quiz questions={[question]} answeredQuestionIds={[question.id]} onAnswered={vi.fn()} />);

    expect(screen.getByText(question.explanation)).toBeInTheDocument();
    expect(screen.getByText('已回答 · 参考答案')).toBeInTheDocument();
  });

  it('supports selecting an answer and submitting with the keyboard', async () => {
    const user = userEvent.setup();
    const question = lessons[1].quiz[0];
    render(<Quiz questions={[question]} answeredQuestionIds={[]} onAnswered={vi.fn()} />);

    await user.tab();
    expect(screen.getByRole('radio', { name: question.options[0] })).toHaveFocus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('radio', { name: question.options[1] })).toBeChecked();
    await user.tab();
    await user.keyboard('{Enter}');

    expect(screen.getByText('答案正确')).toBeInTheDocument();
  });

  it('clears restored feedback when the parent resets saved answer progress', () => {
    const question = lessons[0].quiz[0];
    const { rerender } = render(<Quiz questions={[question]} answeredQuestionIds={[question.id]} onAnswered={vi.fn()} />);
    expect(screen.getByText('已回答 · 参考答案')).toBeInTheDocument();

    rerender(<Quiz questions={[question]} answeredQuestionIds={[]} onAnswered={vi.fn()} />);

    expect(screen.queryByText('已回答 · 参考答案')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: '提交答案' })).toBeInTheDocument();
  });

  it('keeps retry available after a wrong answer is persisted', async () => {
    const user = userEvent.setup();
    const onAnswered = vi.fn();
    const question = lessons[1].quiz[0];
    const { rerender } = render(<Quiz questions={[question]} answeredQuestionIds={[]} onAnswered={onAnswered} />);

    await user.click(screen.getByRole('radio', { name: question.options[0] }));
    await user.click(screen.getByRole('button', { name: '提交答案' }));
    rerender(<Quiz questions={[question]} answeredQuestionIds={[question.id]} onAnswered={onAnswered} />);

    await user.click(screen.getByRole('button', { name: '再答一次' }));
    expect(screen.getByRole('button', { name: '提交答案' })).toBeDisabled();
    expect(screen.getByRole('radio', { name: question.options[0] })).toBeEnabled();
    await user.click(screen.getByRole('radio', { name: question.options[1] }));
    await user.click(screen.getByRole('button', { name: '提交答案' }));
    expect(screen.getByText('答案正确')).toBeInTheDocument();
  });
});
