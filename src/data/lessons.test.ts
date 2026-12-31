import { describe, expect, it } from 'vitest';
import { lessons } from './lessons';

describe('CUDA 课程目录', () => {
  it('keeps seven ordered lessons with unique ids', () => {
    expect(lessons.map(({ id }) => id)).toEqual([
      'model',
      'vector-add',
      'memory',
      'matrix-mul',
      'reduction',
      'transpose',
      'review',
    ]);
    expect(new Set(lessons.map(({ id }) => id)).size).toBe(7);
  });

  it('provides objectives, a short quiz, and official sources for every lesson', () => {
    for (const lesson of lessons) {
      expect(lesson.objectives.length, lesson.id).toBeGreaterThan(0);
      expect(lesson.quiz.length, lesson.id).toBeGreaterThanOrEqual(1);
      expect(lesson.quiz.length, lesson.id).toBeLessThanOrEqual(3);
      expect(lesson.sources.length, lesson.id).toBeGreaterThan(0);
      expect(lesson.sources.every(({ url }) => url.startsWith('https://')), lesson.id).toBe(true);
    }
  });

  it('marks runnable visual experiments as concept simulations', () => {
    expect(lessons.filter(({ simulator }) => simulator).length).toBe(5);
    expect(lessons.filter(({ simulator }) => simulator).every(({ simulationNotice }) => simulationNotice?.includes('不执行'))).toBe(true);
  });
});
