import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { lessons } from '../data/lessons';
import { SimulatorPanel } from './SimulatorPanel';

describe('interactive lesson simulators', () => {
  it('changes vector thread mapping when the block size changes', async () => {
    const user = userEvent.setup();
    const onHighlightChange = vi.fn();
    render(<SimulatorPanel lesson={lessons.find(({ id }) => id === 'vector-add')!} onHighlightChange={onHighlightChange} />);

    expect(screen.getByRole('button', { name: 'Block 2 Thread 2 索引 10 越界' })).toBeInTheDocument();
    expect(onHighlightChange).toHaveBeenLastCalledWith('thread');
    await user.click(screen.getByRole('button', { name: 'Block 2 Thread 2 索引 10 越界' }));
    expect(onHighlightChange).toHaveBeenLastCalledWith('guard');
    await user.selectOptions(screen.getByRole('combobox', { name: '每块线程数' }), '8');
    expect(screen.getByRole('button', { name: 'Block 1 Thread 2 索引 10 越界' })).toBeInTheDocument();
    expect(screen.getByText('gridDim.x = 2')).toBeInTheDocument();
  });

  it('shows all five interactive topics and keeps the CUDA execution disclaimer visible', () => {
    for (const lessonId of ['vector-add', 'memory', 'matrix-mul', 'reduction', 'transpose']) {
      const lesson = lessons.find(({ id }) => id === lessonId)!;
      const { unmount } = render(<SimulatorPanel lesson={lesson} onHighlightChange={vi.fn()} />);
      expect(screen.getByText(lesson.simulationNotice!)).toBeInTheDocument();
      expect(screen.getByRole('group', { name: /模拟步骤控制/ })).toBeInTheDocument();
      unmount();
    }
  });
});
