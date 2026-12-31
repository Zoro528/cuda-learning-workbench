import { lessons } from '../data/lessons';

export interface ProgressState {
  completedLessonIds: string[];
  lastLessonId: string;
  answeredQuestionIds: string[];
}

export const PROGRESS_STORAGE_KEY = 'cuda-learning-progress:v1';
const EMPTY_PROGRESS: ProgressState = { completedLessonIds: [], lastLessonId: 'model', answeredQuestionIds: [] };
const lessonIds = new Set(lessons.map(({ id }) => id));
const questionIds = new Set(lessons.flatMap(({ quiz }) => quiz.map(({ id }) => id)));

function getStorage(storage?: Storage): Storage | undefined {
  if (storage) return storage;
  try {
    return typeof window === 'undefined' ? undefined : window.localStorage;
  } catch {
    return undefined;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function validIds(value: unknown, allowed: Set<string>): string[] {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.filter((id): id is string => typeof id === 'string' && allowed.has(id)))];
}

export function loadProgress(storage?: Storage): ProgressState {
  try {
    const raw = getStorage(storage)?.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return { ...EMPTY_PROGRESS };
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed)) return { ...EMPTY_PROGRESS };
    const lastLessonId = typeof parsed.lastLessonId === 'string' && lessonIds.has(parsed.lastLessonId) ? parsed.lastLessonId : EMPTY_PROGRESS.lastLessonId;
    return {
      completedLessonIds: validIds(parsed.completedLessonIds, lessonIds),
      lastLessonId,
      answeredQuestionIds: validIds(parsed.answeredQuestionIds, questionIds),
    };
  } catch {
    return { ...EMPTY_PROGRESS };
  }
}

export function saveProgress(progress: ProgressState, storage?: Storage): void {
  try {
    getStorage(storage)?.setItem(PROGRESS_STORAGE_KEY, JSON.stringify({
      completedLessonIds: validIds(progress.completedLessonIds, lessonIds),
      lastLessonId: lessonIds.has(progress.lastLessonId) ? progress.lastLessonId : EMPTY_PROGRESS.lastLessonId,
      answeredQuestionIds: validIds(progress.answeredQuestionIds, questionIds),
    }));
  } catch {
    // Storage may be disabled by privacy settings; keep the in-memory lesson usable.
  }
}

export function clearProgress(storage?: Storage): void {
  try {
    getStorage(storage)?.removeItem(PROGRESS_STORAGE_KEY);
  } catch {
    // Clearing progress must not make course navigation unavailable.
  }
}
