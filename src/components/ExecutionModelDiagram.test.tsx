import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { ExecutionModelDiagram } from './ExecutionModelDiagram';

describe('CUDA execution hierarchy diagram', () => {
  it('updates the selected block and thread index explanation', async () => {
    const user = userEvent.setup();
    render(<ExecutionModelDiagram />);

    await user.click(screen.getByRole('button', { name: '选择 Block 1' }));
    await user.click(screen.getByRole('button', { name: '选择 Block 1 Thread 2' }));

    expect(screen.getByText('blockIdx.x = 1 · threadIdx.x = 2')).toBeInTheDocument();
    expect(screen.getByText('此线程属于 Block 1；块内可通过 shared memory 协作。')).toBeInTheDocument();
  });
});
