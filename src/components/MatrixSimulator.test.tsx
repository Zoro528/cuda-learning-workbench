import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { MatrixSimulator } from './MatrixSimulator';

describe('matrix tile visualization', () => {
  it('highlights the A, B, and C tiles in their distinct matrix coordinates', async () => {
    const user = userEvent.setup();
    const { container } = render(<MatrixSimulator onHighlightChange={vi.fn()} />);

    for (let index = 0; index < 4; index += 1) {
      await user.click(screen.getByRole('button', { name: /^下一步$/ }));
    }

    const [matrixA, matrixB, matrixC] = Array.from(container.querySelectorAll('.matrix-grid-wrap'));
    expect(Array.from(matrixA.querySelectorAll('.matrix-cell.load')).map((cell) => cell.textContent)).toEqual(['A02', 'A12']);
    expect(Array.from(matrixB.querySelectorAll('.matrix-cell.load')).map((cell) => cell.textContent)).toEqual(['B20', 'B21']);
    expect(Array.from(matrixC.querySelectorAll('.matrix-cell.target')).map((cell) => cell.textContent)).toEqual(['C00', 'C01', 'C10', 'C11']);
    expect(matrixC.querySelectorAll('.matrix-cell.load')).toHaveLength(0);

    await user.click(screen.getByRole('button', { name: '写回结果' }));
    expect(matrixA.querySelectorAll('.matrix-cell.store')).toHaveLength(0);
    expect(matrixB.querySelectorAll('.matrix-cell.store')).toHaveLength(0);
    expect(matrixC.querySelectorAll('.matrix-cell.store')).toHaveLength(4);
  });

  it('shows a selectable partial edge tile for non-multiple matrix dimensions', async () => {
    const user = userEvent.setup();
    render(<MatrixSimulator onHighlightChange={vi.fn()} />);

    await user.selectOptions(screen.getByRole('combobox', { name: '矩阵行数 M' }), '4');
    expect(screen.getByRole('img', { name: '矩阵乘法 A 4 × 3，B 3 × 4，C 4 × 4' })).toBeInTheDocument();
  });
});
