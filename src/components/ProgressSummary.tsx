import { Check, RotateCcw } from 'lucide-react';

interface ProgressSummaryProps {
  completedLessonIds: string[];
  totalLessons: number;
  hasSavedProgress: boolean;
  onClear: () => void;
}

export function ProgressSummary({ completedLessonIds, totalLessons, hasSavedProgress, onClear }: ProgressSummaryProps) {
  const percentage = totalLessons ? Math.round((completedLessonIds.length / totalLessons) * 100) : 0;
  return (
    <section className="progress-summary" aria-label="学习进度">
      <div className="progress-summary-top"><span>课程进度</span><strong>{completedLessonIds.length} / {totalLessons}</strong></div>
      <div className="progress-track" role="progressbar" aria-label="已完成课程比例" aria-valuemin={0} aria-valuemax={totalLessons} aria-valuenow={completedLessonIds.length}><span style={{ width: `${percentage}%` }} /></div>
      <div className="progress-summary-bottom"><span>{percentage === 100 ? <><Check size={12} />课程已完成</> : '进度保存在此浏览器'}</span><button type="button" onClick={onClear} disabled={!hasSavedProgress} aria-label="清除学习进度"><RotateCcw size={12} />重置</button></div>
    </section>
  );
}
