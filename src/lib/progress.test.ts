import { beforeEach, describe, expect, it } from 'vitest';
import { clearProgress, loadProgress, saveProgress } from './progress';

const lessonIds = ['model', 'vector-add', 'memory', 'matrix-mul', 'reduction', 'transpose', 'review'];
const questionIds = ['model-q1', 'vector-q1', 'memory-q1', 'matrix-q1', 'reduction-q1', 'transpose-q1', 'review-q1', 'review-q2', 'review-q3'];

function memoryStorage() {
  const values = new Map<string, string>();
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => { values.set(key, value); },
    removeItem: (key: string) => { values.delete(key); },
  } as unknown as Storage;
}

describe('local learning progress', () => {
  let storage: Storage;
  beforeEach(() => { storage = memoryStorage(); });

  it('starts with the first lesson when no saved progress exists', () => {
    expect(loadProgress(storage)).toEqual({ completedLessonIds: [], lastLessonId: 'model', answeredQuestionIds: [] });
  });

  it('saves and restores valid lesson and question progress', () => {
    const progress = { completedLessonIds: ['model', 'vector-add'], lastLessonId: 'vector-add', answeredQuestionIds: ['model-q1'] };

    saveProgress(progress, storage);

    expect(loadProgress(storage)).toEqual(progress);
  });

  it('ignores corrupt JSON and filters identifiers not present in the course', () => {
    storage.setItem('cuda-learning-progress:v1', '{bad json');
    expect(loadProgress(storage).lastLessonId).toBe('model');

    storage.setItem('cuda-learning-progress:v1', JSON.stringify({ completedLessonIds: ['model', 'unknown'], lastLessonId: 'missing', answeredQuestionIds: ['vector-q1', 'missing-q'] }));
    expect(loadProgress(storage)).toEqual({ completedLessonIds: ['model'], lastLessonId: 'model', answeredQuestionIds: ['vector-q1'] });
  });

  it('remains usable when storage methods throw and clears the saved key', () => {
    const broken = { getItem: () => { throw new Error('blocked'); }, setItem: () => { throw new Error('blocked'); }, removeItem: () => { throw new Error('blocked'); } } as unknown as Storage;

    expect(() => loadProgress(broken)).not.toThrow();
    expect(() => saveProgress({ completedLessonIds: [], lastLessonId: 'model', answeredQuestionIds: [] }, broken)).not.toThrow();
    expect(() => clearProgress(broken)).not.toThrow();

    saveProgress({ completedLessonIds: ['model'], lastLessonId: 'model', answeredQuestionIds: [] }, storage);
    clearProgress(storage);
    expect(loadProgress(storage)).toEqual({ completedLessonIds: [], lastLessonId: 'model', answeredQuestionIds: [] });
  });

  it('accepts the course catalog as the validation source', () => {
    const progress = { completedLessonIds: lessonIds, lastLessonId: 'review', answeredQuestionIds: questionIds };
    saveProgress(progress, storage);
    expect(loadProgress(storage)).toEqual(progress);
  });
});
