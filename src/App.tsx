import { useEffect, useState } from 'react';
import { lessonById, lessons } from './data/lessons';
import { LessonContent } from './components/LessonContent';
import { StudyShell } from './components/StudyShell';
import { clearProgress, loadProgress, saveProgress } from './lib/progress';

export default function App() {
  const [progress, setProgress] = useState(loadProgress);
  const activeLessonId = progress.lastLessonId;
  const lesson = lessonById[activeLessonId] ?? lessons[0];

  useEffect(() => { saveProgress(progress); }, [progress]);

  const selectLesson = (lessonId: string) => setProgress((current) => ({ ...current, lastLessonId: lessonId }));
  const completeLesson = () => setProgress((current) => ({ ...current, completedLessonIds: current.completedLessonIds.includes(lesson.id) ? current.completedLessonIds : [...current.completedLessonIds, lesson.id] }));
  const answerQuestion = (questionId: string) => setProgress((current) => ({ ...current, answeredQuestionIds: current.answeredQuestionIds.includes(questionId) ? current.answeredQuestionIds : [...current.answeredQuestionIds, questionId] }));
  const resetProgress = () => {
    clearProgress();
    setProgress({ completedLessonIds: [], lastLessonId: 'model', answeredQuestionIds: [] });
  };

  return (
    <StudyShell lessons={lessons} activeLessonId={lesson.id} onSelectLesson={selectLesson} completedLessonIds={progress.completedLessonIds} hasSavedProgress={progress.completedLessonIds.length > 0 || progress.answeredQuestionIds.length > 0 || progress.lastLessonId !== 'model'} onClearProgress={resetProgress}>
      <LessonContent lesson={lesson} completed={progress.completedLessonIds.includes(lesson.id)} onComplete={completeLesson} answeredQuestionIds={progress.answeredQuestionIds} onQuestionAnswered={answerQuestion} />
    </StudyShell>
  );
}
