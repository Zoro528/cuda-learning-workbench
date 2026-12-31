import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ProgressSummary } from './ProgressSummary';

describe('progress reset control', () => {
  it('allows clearing answered-only or recently visited progress', async () => {
    const user = userEvent.setup();
    const onClear = vi.fn();
    const { rerender } = render(<ProgressSummary completedLessonIds={[]} totalLessons={7} hasSavedProgress={false} onClear={onClear} />);
    expect(screen.getByRole('button', { name: '清除学习进度' })).toBeDisabled();

    rerender(<ProgressSummary completedLessonIds={[]} totalLessons={7} hasSavedProgress onClear={onClear} />);
    await user.click(screen.getByRole('button', { name: '清除学习进度' }));
    expect(onClear).toHaveBeenCalledOnce();
  });
});
