import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import App from './App';

describe('CUDA 学习工作台', () => {
  beforeEach(() => {
    const values = new Map<string, string>();
    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      value: {
        getItem: (key: string) => values.get(key) ?? null,
        setItem: (key: string, value: string) => values.set(key, value),
        removeItem: (key: string) => values.delete(key),
        clear: () => values.clear(),
      },
    });
  });

  it('shows the course title and lesson navigation', () => {
    render(<App />);

    expect(screen.getByRole('link', { name: 'CUDA 学习工作台首页' })).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: '课程目录' })).toBeInTheDocument();
  });

  it('switches the lesson content from the course navigation', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: '线程索引与 vectorAdd' }));

    expect(screen.getByRole('heading', { level: 1, name: '线程索引与 vectorAdd' })).toBeInTheDocument();
    expect(screen.getByText(/不执行 CUDA Kernel/)).toBeInTheDocument();
  });

  it('searches lesson titles and opens the selected result', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: '搜索课程' }));
    await user.type(screen.getByRole('textbox', { name: '搜索课程' }), '规约');
    await user.click(screen.getByRole('button', { name: '选择 并行规约' }));

    expect(screen.getByRole('heading', { level: 1, name: '并行规约' })).toBeInTheDocument();
  });

  it('restores the last lesson after a reload and clears saved completion progress', async () => {
    const user = userEvent.setup();
    const view = render(<App />);

    await user.click(screen.getByRole('button', { name: '线程索引与 vectorAdd' }));
    expect(JSON.parse(window.localStorage.getItem('cuda-learning-progress:v1')!).lastLessonId).toBe('vector-add');
    view.unmount();

    render(<App />);
    expect(screen.getByRole('heading', { level: 1, name: '线程索引与 vectorAdd' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: '完成课程' }));
    expect(JSON.parse(window.localStorage.getItem('cuda-learning-progress:v1')!).completedLessonIds).toEqual(['vector-add']);
    await user.click(screen.getByRole('button', { name: '清除学习进度' }));

    expect(screen.getByRole('heading', { level: 1, name: 'CUDA 执行模型' })).toBeInTheDocument();
    expect(JSON.parse(window.localStorage.getItem('cuda-learning-progress:v1')!).completedLessonIds).toEqual([]);
  });
});
