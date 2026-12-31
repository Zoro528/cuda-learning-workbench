import { Check } from 'lucide-react';
import type { Lesson } from '../types';

interface LessonNavProps {
  lessons: Lesson[];
  activeLessonId: string;
  onSelect: (lessonId: string) => void;
  completedLessonIds?: string[];
}

export function LessonNav({ lessons, activeLessonId, onSelect, completedLessonIds = [] }: LessonNavProps) {
  return (
    <nav aria-label="课程目录" className="lesson-navigation">
      {lessons.map((lesson, index) => {
        const active = lesson.id === activeLessonId;
        const completed = completedLessonIds.includes(lesson.id);
        return (
          <button
            aria-current={active ? 'page' : undefined}
            aria-label={lesson.title}
            className={`nav-item${active ? ' active' : ''}${completed ? ' completed' : ''}`}
            key={lesson.id}
            onClick={() => onSelect(lesson.id)}
            type="button"
          >
            <span className="nav-index">{String(index + 1).padStart(2, '0')}</span>
            <span className="nav-title">{lesson.title}</span>
            <span className="nav-state" aria-hidden="true">
              {completed ? <Check size={14} /> : active ? <i className="nav-dot" /> : null}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
