import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { PlaybackControls } from './PlaybackControls';

describe('simulator playback controls', () => {
  it('steps forward, resets, and disables next at the final step', async () => {
    const user = userEvent.setup();
    const onStepChange = vi.fn();
    const view = render(<PlaybackControls step={0} stepCount={3} playing={false} speed={1} onStepChange={onStepChange} onPlayingChange={vi.fn()} onSpeedChange={vi.fn()} />);

    await user.click(screen.getByRole('button', { name: '下一步' }));
    expect(onStepChange).toHaveBeenLastCalledWith(1);

    await user.click(screen.getByRole('button', { name: '重置' }));
    expect(onStepChange).toHaveBeenLastCalledWith(0);

    view.rerender(<PlaybackControls step={2} stepCount={3} playing={false} speed={1} onStepChange={onStepChange} onPlayingChange={vi.fn()} onSpeedChange={vi.fn()} />);
    expect(view.getByRole('button', { name: '下一步' })).toBeDisabled();
  });

  it('reports the current position and accepts a new playback speed', async () => {
    const user = userEvent.setup();
    const onSpeedChange = vi.fn();
    render(<PlaybackControls step={1} stepCount={6} playing={false} speed={1} onStepChange={vi.fn()} onPlayingChange={vi.fn()} onSpeedChange={onSpeedChange} />);

    expect(screen.getByText('02 / 06')).toBeInTheDocument();
    await user.selectOptions(screen.getByRole('combobox', { name: '播放速度' }), '2');
    expect(onSpeedChange).toHaveBeenCalledWith(2);
  });
});
